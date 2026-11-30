// VISUAL TEST ONLY (Engine 4.5): the five new reusable arm poses (warn, greet, shockArmsOut, handoff, holdProp) next to a plain `point`. Silent, no narration, nothing is published.
import type { Storyboard } from "../story/types";
import { fovMm } from "../engine4/camera";

const base = { set: "e4Principal", light: "interior" as const };
const cam = { move: "at", pos: [0.0, 1.35, 3.4], look: [0, 1.1, 0], fov: fovMm(28), blur: 0 } as never;
const shot = (gesture: string, hold?: string) => ({ ...base, dur: 1.5, camera: cam, note: gesture,
  actors: [{ who: "leo", at: [0, 0, 0] as [number, number, number], act: "neutral" as const, facing: "camera" as const, gesture: gesture as never, ...(hold ? { hold } : {}), keys: [{ t: 0, expr: "determined" as const }] }] });
export const POSES_TEST: Storyboard = {
  id: "poses-test", title: "Engine 4.5 arm-pose test clip (7.5 s)",
  cast: { leo: "leoHoodie" },
  captions: false, music: false, engine: 4, engine45: true, autoSfx: false, motionBlur: true, controlledBlur: true,
  shots: [shot("point"), shot("warn"), shot("greet"), shot("shockArmsOut"), shot("handoff", "coffeeMugHeld"), shot("holdProp", "coffeeMugHeld")],
};

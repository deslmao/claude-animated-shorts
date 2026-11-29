// VISUAL TEST ONLY (Engine 4.5 clean look): the same rooms and characters as the Episode 5 look, with `cleanLook: true`. Silent, no narration, nothing is published.
// A/B: set `cleanLook` to false (CLEAN_TEST_OFF) to see the old look from the same cameras.
import type { Storyboard } from "../story/types";
import { fovMm } from "../engine4/camera";

const mk = (id: string, clean: boolean): Storyboard => ({
  id, title: `Engine 4.5 clean-look test (${clean ? "on" : "off"})`,
  cast: { dex: "dexJ", leo: "leoHoodie", hale: "hale" },
  captions: false, music: false, engine: 4, engine45: true, ...(clean ? { cleanLook: true } : {}), autoSfx: false,
  shots: [
    { set: "e4Hallway", light: "interior", dur: 1.5, camera: { move: "at", pos: [1.2, 1.5, 3.8], look: [0, 1.2, -2], fov: fovMm(28), blur: 0 } as never, note: "hall wide",
      actors: [{ who: "leo", at: [0.4, 0, 0.2], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "neutral" }] }] },
    { set: "e4Hallway", light: "interior", dur: 1.5, camera: { move: "at", pos: [0.6, 1.05, 1.5], look: [0.4, 1.0, 0.2], fov: fovMm(60), blur: 0 } as never, note: "face close-up (matte check)",
      actors: [{ who: "leo", at: [0.4, 0, 0.2], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "smile" }] }] },
    { set: "e4Classroom", light: "interior", dur: 1.5, camera: { move: "at", pos: [1.6, 1.5, 3.0], look: [-0.5, 1.1, -1.0], fov: fovMm(26), blur: 0 } as never, note: "classroom",
      actors: [{ who: "dex", at: [-0.8, 0, -0.6], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "grin" }] }] },
    { set: "e4Principal", light: "interior", dur: 1.5, camera: { move: "at", pos: [1.9, 1.4, 3.5], look: [-0.15, 1.0, -0.2], fov: fovMm(24), blur: 0 } as never, note: "principal",
      actors: [{ who: "hale", at: [0, 0.5, -2.15], act: "neutral", facing: "camera", mode: "sit", keys: [{ t: 0, expr: "stern" }] }, { who: "dex", at: [0.45, 0, -0.1], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "grin" }] }] },
    { set: "e4Library", light: "interior", dur: 1.5, camera: { move: "at", pos: [1.8, 1.5, 3.0], look: [-0.3, 1.0, -1.0], fov: fovMm(26), blur: 0 } as never, note: "library",
      actors: [{ who: "leo", at: [0, 0, -1.6], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "thinking" }] }] },
  ],
});
export const CLEAN_TEST: Storyboard = mk("clean-test", true);
export const CLEAN_TEST_OFF: Storyboard = mk("clean-test-off", false);

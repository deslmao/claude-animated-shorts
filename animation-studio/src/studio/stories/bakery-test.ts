// VISUAL TEST ONLY (Episode 6 realism test): ONE Blender-baked vignette (the Corner Bakery Counter, blender/sets/bakery_counter.py) with Leo standing in it, `cleanLook: true`
// (AgX, soft bloom, matte cards). Silent, no narration, nothing is published.
import type { Storyboard } from "../story/types";
import { fovMm } from "../engine4/camera";

export const BAKERY_TEST: Storyboard = {
  id: "bakery-test", title: "Corner Bakery Counter: Blender-baked realism test",
  cast: { leo: "leoHoodie" },
  captions: false, music: false, engine: 4, engine45: true, cleanLook: true, autoSfx: false,
  shots: [
    { set: "e4Bakery", light: "interior", dur: 1.5, camera: { move: "at", pos: [-1.3, 1.4, 2.6], look: [0.2, 1.1, -0.85], fov: fovMm(30), blur: 0 } as never, note: "wide: Leo at the counter, sun raking in from the window",
      actors: [{ who: "leo", at: [-0.2, 0, 0.1], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "smile" }] }] },
    { set: "e4Bakery", light: "interior", dur: 1.5, camera: { move: "at", pos: [-1.2, 1.3, 2.3], look: [0.3, 1.1, -0.8], fov: fovMm(28), blur: 0 } as never, note: "medium: Leo by the glass display, the brass scale beyond",
      actors: [{ who: "leo", at: [-0.1, 0, 0.5], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "thinking" }] }] },
    { set: "e4Bakery", light: "interior", dur: 1.5, camera: { move: "at", pos: [1.0, 1.35, 0.8], look: [0.78, 1.28, -0.85], fov: fovMm(50), blur: 0 } as never, note: "the brass balance scale (hero prop)",
      actors: [{ who: "leo", at: [-0.6, 0, 0.5], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "neutral" }] }] },
  ],
};

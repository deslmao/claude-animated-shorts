// VISUAL TEST ONLY (Engine 4.5): the lanes (contact shadow under every pair of feet, UI and comic overlays drawn in front of the cards), the springPop, the dialogue bob,
// word-anchored face snaps and the four comic overlays, in the principal's office. Silent, no narration, nothing is published.
import type { Storyboard } from "../story/types";
import { fovMm } from "../engine4/camera";

type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
const over = (id: string, who: string, side: 1 | -1, lift: number, t: number): PropS => ({ id, at: [0, 0, 0], scale: 1, hover: { who, side, lift }, steps: [{ t }] }) as PropS;
const base = { set: "e4Principal", light: "interior" as const };
export const E45_TEST: Storyboard = {
  id: "e45-test", title: "Engine 4.5 test clip (4 s)",
  cast: { dex: "dexJ", leo: "leoHoodie", hale: "hale" },
  captions: false, music: false, engine: 4, engine45: true, autoSfx: false, motionBlur: true, controlledBlur: true,
  shots: [
    { ...base, dur: 2.0, camera: { move: "at", pos: [1.9, 1.4, 3.5], look: [-0.15, 1.0, -0.2], fov: fovMm(24), blur: 0 } as never, note: "1: Dex snaps angry on 0.8 s with an anger vein; Leo sweats; shock lines on Hale",
      props: [over("angerVein", "dex", 1, 0.0, 0.9), over("sweatDrop", "leo", -1, -0.05, 0.5), over("shockLines", "hale", 1, -0.25, 1.2), { id: "heightBadge", variant: "5'0\"", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: 0.2 }, steps: [{ t: 0.2 }] } as PropS],
      actors: [
        { who: "dex", at: [0.45, 0, -0.1], act: "neutral", facing: "camera", talk: [[0.3, 1.8]], snaps: [{ t: 0.8, expr: "angry", brow: [-2, 3, 2], hold: 0.8 }], keys: [{ t: 0, expr: "grin" }, { t: 1.2, d: 0.3, expr: "grin", tilt: -4 }] },
        { who: "leo", at: [-0.9, 0, 0.9], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "nervous" }] },
        { who: "hale", at: [0, 0.5, -2.15], act: "neutral", facing: "camera", mode: "sit", keys: [{ t: 0, expr: "stern" }] }] },
    { ...base, dur: 2.0, camera: { move: "at", pos: [1.5, 1.3, 3.2], look: [-0.1, 1.0, 0.0], fov: fovMm(28), blur: 0 } as never, note: "2: a smug sparkle on Leo, a POP cloud in front of Dex, a stand-on-the-desk contact check",
      props: [over("smugSparkle", "leo", 1, 0.0, 0.3), { id: "popPuff", variant: "down", at: [0, 0, 0], scale: 0.9, hover: { who: "dex", side: 1, lift: -0.55 }, steps: [{ t: 0.8 }] } as PropS],
      actors: [
        { who: "dex", at: [0.45, 0, -0.1], act: "neutral", facing: "camera", keys: [{ t: 0, expr: "shock" }, { t: 1.0, d: 0.3, expr: "scared" }] },
        { who: "leo", at: [-0.5, 0, 0.5], act: "neutral", facing: "camera", talk: [[0.2, 1.8]], snaps: [{ t: 0.9, expr: "smile", hold: 0.6 }], keys: [{ t: 0, expr: "determined" }] },
        { who: "hale", at: [0, 0.5, -2.15], act: "neutral", facing: "camera", mode: "sit", keys: [{ t: 0, expr: "stern" }] }] },
  ],
};

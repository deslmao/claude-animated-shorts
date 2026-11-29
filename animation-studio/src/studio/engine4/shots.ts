// Engine 4.5 shot library (opt-in helpers; nothing imports this unless a storyboard does). Each helper returns a story camera of the
// `{ move: "at", pos, look, fov, blur }` kind, so it drops into any `cuts` list or `camera` field. Names follow the PenguRuckus-style shot list in
// CLAUDE.md. Rules baked in: a camera never goes below floor level (y >= 0.12), a figure is never shot from steeper than ~50 degrees above
// (it flattens), lenses come from engine4/camera.ts (fovMm / blurMm).
import { fovMm, blurMm } from "./camera";

export type V3 = [number, number, number];
export type ShotCam = { move: "at"; pos: V3; look: V3; fov: number; blur: number; creep?: number; roll?: number };
type Opt = { creep?: number; roll?: number };

const cam = (pos: V3, look: V3, mm: number, o: Opt = {}): ShotCam => ({ move: "at", pos: [pos[0], Math.max(0.12, pos[1]), pos[2]], look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o });
const rad = (d: number) => (d * Math.PI) / 180;
/** a point `dist` metres from `t` at azimuth `az` (0 = from +z, the usual camera side) and elevation `el` degrees above (negative = below) the horizontal */
const around = (t: V3, dist: number, az: number, el: number): V3 => [t[0] + dist * Math.sin(rad(az)) * Math.cos(rad(el)), t[1] + dist * Math.sin(rad(el)), t[2] + dist * Math.cos(rad(az)) * Math.cos(rad(el))];

export const SHOTS = {
  /** world-establishing bird's-eye (`high_45` / `aerial`): geography and the world rule in the first 10 s. 45 degrees, wide lens, aimed at the room's centre */
  aerial: (centre: V3, dist = 7, az = 0, mm = 22, o: Opt = {}) => cam(around(centre, dist, az, 45), centre, mm, { creep: 0.1, ...o }),
  /** power angle UP (`low_angle`): shoot steeply up at a dominant, wealthy or intimidating subject or a monument (aim at the chest/face height) */
  lowAngle: (subject: V3, dist = 2.4, az = 0, mm = 28, o: Opt = {}) => cam(around(subject, dist, az, -18), subject, mm, { creep: 0.05, ...o }),
  /** power angle DOWN (`high_angle`): shoot down on a defeated or vulnerable subject. Kept at 40 degrees: steeper flattens the figure */
  highAngle: (subject: V3, dist = 3, az = 0, mm = 35, o: Opt = {}) => cam(around(subject, dist, az, 40), subject, mm, { creep: 0.05, ...o }),
  /** over the shoulder (`ots`): the camera sits just behind and above `shoulder` (the foreground character's shoulder, which fills one edge of the frame), looking at `subject` */
  ots: (shoulder: V3, subject: V3, side: 1 | -1 = 1, mm = 50, o: Opt = {}) => {
    const dx = shoulder[0] - subject[0], dz = shoulder[2] - subject[2], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    return cam([shoulder[0] + ux * 0.45 + -uz * 0.22 * side, shoulder[1] + 0.12, shoulder[2] + uz * 0.45 + ux * 0.22 * side], subject, mm, { creep: 0.04, ...o });
  },
  /** peek through (`peek_through`): the camera sits right behind a blocker (a doorway edge, bars, a prop at `through`) so it frames the foreground on purpose and the subject beyond it */
  peekThrough: (through: V3, subject: V3, mm = 40, o: Opt = {}) => {
    const dx = through[0] - subject[0], dz = through[2] - subject[2], L = Math.hypot(dx, dz) || 1;
    return cam([through[0] + (dx / L) * 0.3, through[1], through[2] + (dz / L) * 0.3], subject, mm, { creep: 0.06, ...o });
  },
  /** clean top-down insert (`flat_lay_insert`): for notes, letters, math and cheat sheets. Straight down, centred, no roll, a normal lens, so the paper is 100 % readable and nothing overlaps it (keep UI badges away from `paper`) */
  flatLay: (paper: V3, height = 1.1, mm = 35, o: Opt = {}) => cam([paper[0], paper[1] + height, paper[2] + 0.001], paper, mm, { creep: 0.015, ...o }),
  /** subtle Dutch tilt for chaotic or high-tension beats: the same framing, rolled (2-6 degrees reads as unease, more as a gimmick) */
  dutch: (base: ShotCam, deg = 4): ShotCam => ({ ...base, roll: rad(deg) }),
  /** a motivated tracking move (`track`): two framings for a `glide` beat, the camera travelling alongside a walker/runner from `a` to `b` at `side` metres and lens height `h` */
  track: (a: V3, b: V3, side = 2.2, h = 1.2, mm = 35): [ShotCam, ShotCam] => {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
    const at = (p: V3): ShotCam => cam([p[0] + nx * side, h, p[2] + nz * side], [p[0], p[1] + 1.0, p[2]], mm, { creep: 0.02 });
    return [at(a), at(b)];
  },
  /** low to the ground, tracking a key prop (a rolling ball, a dropped phone): the camera at 0.25 m looking along the prop's path */
  lowTrack: (prop: V3, heading: V3, mm = 24, o: Opt = {}) => cam([prop[0] - heading[0] * 0.9 + heading[2] * 0.3, 0.25, prop[2] - heading[2] * 0.9 - heading[0] * 0.3], [prop[0] + heading[0], prop[1] + 0.1, prop[2] + heading[2]], mm, { creep: 0.04, ...o }),
};

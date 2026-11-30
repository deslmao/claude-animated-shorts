// Clean-look framing guardrails (Engine 4.5, every `cleanLook: true` episode; owner, 30 Nov 2026). Hard preflight FAILURES, run by scripts/preflight.ts (and printed by e4-pace):
//  1. Badge safe zone: a floating stat / weight badge must sit fully inside the safe frame while it is on screen (no "0 LBS" or "20 LBS" clipped by the top edge).
//  2. Minimum camera clearance: a camera may not sit inside / against a character's torso or head, nor against a set wall; and it may not stare into a blank wall (a "blind zoom": the view
//     hits a wall within 1.2 m with no character or badge in the middle of the frame).
//  3. Foreground obstruction: a character who is not the shot's subject may not cover more than 15 % of the frame in front of the subject.
// The numbers are conservative projections (camera pose from the shot's keys, actor positions from their `at` and walks, badge size from its scale), sampled every 5 frames.
import type { Storyboard } from "../story/types";
import { runKeys } from "../camera/keys";
import { actorPos, whereOf } from "../story/compile";
import { PORCH_ROOM, BUSSTOP_ROOM, CALLCENTER_ROOM, BALCONY_ROOM, MAINSTREET_ROOM, BAKERYEXT_ROOM, ROOFTOP_ROOM, SWITCHBOARD_ROOM, PLAZA_ROOM } from "./bakedSets";
import { BAKERY_ROOM } from "./bakery";

type V3 = [number, number, number];
const ROOM_OF: Record<string, { x0: number; x1: number; z0: number; z1: number }> = { e4Porch: PORCH_ROOM, e4BusStop: BUSSTOP_ROOM, e4CallCenter: CALLCENTER_ROOM, e4Balcony: BALCONY_ROOM, e4Bakery: BAKERY_ROOM, e4MainStreet: MAINSTREET_ROOM, e4BakeryExt: BAKERYEXT_ROOM, e4Rooftop: ROOFTOP_ROOM, e4Switchboard: SWITCHBOARD_ROOM, e4Plaza: PLAZA_ROOM };
const ASPECT = 9 / 16, SAFE_X = 0.96, SAFE_TOP = 0.94, SAFE_BOTTOM = -0.9;
const KID = /^(leo|tom|kid|sam|tia|mia|dex)/i;
const crownOf = (who: string, cast: string) => (KID.test(who) || KID.test(cast) ? 1.3 : 1.8);   // measured on rendered stills: an adult card's crown (bun included) is about 1.8 m
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Cam = { pos: V3; look: V3; fov: number; roll?: number };
const basis = (c: Cam) => { const f = norm(sub(c.look, c.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return { f, r, u, tanH: Math.tan((c.fov * Math.PI) / 360) }; };
const project = (c: Cam, b: ReturnType<typeof basis>, p: V3) => { const d = sub(p, c.pos), z = dot(d, b.f); if (z < 0.05) return null; return { x: dot(d, b.r) / (z * b.tanH * ASPECT), y: dot(d, b.u) / (z * b.tanH), z }; };

/** footprints of baked furniture and walls an actor must not stand inside (Episode 6 lesson: Tom stood inside the bakery bistro table). `top` = the height of its top: a character whose feet are
 *  at or above it (on a declared surface) is standing ON it. Boxes are in metres, from the Blender scripts. */
type Blocker = { name: string; x0: number; x1: number; z0: number; z1: number; top: number };
export const BLOCKERS: Record<string, Blocker[]> = {
  e4Bakery: [{ name: "the bistro table", x0: -1.6, x1: -0.8, z0: 0.15, z1: 0.95, top: 1.0 }, { name: "a stool", x0: -1.85, x1: -1.45, z0: 0.4, z1: 0.8, top: 0.5 }, { name: "a stool", x0: -1.3, x1: -0.9, z0: 0.85, z1: 1.25, top: 0.5 }, { name: "the counter", x0: -1.5, x1: 1.5, z0: -1.4, z1: -0.3, top: 0.97 }],
  e4Porch: [{ name: "the table", x0: -1.65, x1: -0.95, z0: -0.95, z1: -0.15, top: 1.12 }, { name: "the back wall", x0: -2.0, x1: 2.0, z0: -1.7, z1: -1.2, top: 9 }],
  e4MainStreet: [{ name: "the houses", x0: -4.2, x1: 4.2, z0: -3.5, z1: -2.4, top: 9 }],
  e4BakeryExt: [{ name: "the bakery", x0: -2.5, x1: 1.7, z0: -3.0, z1: -1.58, top: 9 }, { name: "the neighbour house", x0: 2.1, x1: 3.7, z0: -3.0, z1: -1.58, top: 9 }, { name: "the street lamp", x0: 2.2, x1: 2.4, z0: 0.1, z1: 0.3, top: 9 }, { name: "the bread crates", x0: -3.0, x1: -2.4, z0: -0.65, z1: -0.15, top: 1.1 }, { name: "the bench", x0: -0.45, x1: 0.85, z0: 0.15, z1: 0.55, top: 0.53 }, { name: "the toolbox", x0: 1.5, x1: 1.9, z0: 0.8, z1: 1.0, top: 0.3 }],
  e4Rooftop: [{ name: "the lantern base", x0: -0.15, x1: 0.55, z0: -0.75, z1: -0.05, top: 0.2 }, { name: "the chimney", x0: 1.25, x1: 1.75, z0: -1.75, z1: -1.25, top: 9 }, { name: "the hatch", x0: -1.85, x1: -0.95, z0: -1.55, z1: -0.85, top: 0.22 }, { name: "the back parapet", x0: -2.4, x1: 2.4, z0: -2.4, z1: -2.0, top: 9 }],
  e4Switchboard: [{ name: "the desk", x0: -0.6, x1: 1.0, z0: -1.0, z1: -0.2, top: 0.8 }, { name: "the switch wall", x0: -2.0, x1: 2.0, z0: -2.5, z1: -2.2, top: 9 }],
  e4Plaza: [{ name: "the mansion wall", x0: -4.5, x1: 4.5, z0: -3.5, z1: -3.1, top: 9 }, { name: "the balustrade", x0: -2.0, x1: 2.0, z0: -1.42, z1: -1.28, top: 4.2 }, { name: "a column", x0: -1.7, x1: -1.3, z0: -2.5, z1: -2.1, top: 9 }, { name: "a column", x0: 1.3, x1: 1.7, z0: -2.5, z1: -2.1, top: 9 }],
};
export const cleanLookGuards = (sb: Storyboard, film: { shots: { a: number; b: number; keys: never[]; set: string }[] }): string[] => {
  if (!sb.cleanLook) return [];
  const fails: string[] = [], FPS = 30;
  film.shots.forEach((fs, k) => {
    const s = sb.shots[k], first: Record<string, string> = {}, count: Record<string, number> = {};
    const flag = (kind: string, msg: string) => { first[kind] ??= msg; count[kind] = (count[kind] ?? 0) + 1; };
    const room = ROOM_OF[s.set];
    for (let f = fs.a; f < fs.b; f += 5) {
      const tt = (f - fs.a) / FPS, c = runKeys(fs.keys, f) as unknown as Cam, b = basis(c);
      const actors = s.actors.map((a) => { const p = actorPos(s.set, a, tt), h = (a as { mode?: string }).mode === "sit" ? 1.15 : crownOf(a.who, String(sb.cast[a.who] ?? "")); return { who: a.who, p, h, head: [p[0], p[1] + h, p[2]] as V3, mid: [p[0], p[1] + h * 0.55, p[2]] as V3 }; });
      // 0. actors against baked furniture and walls
      for (const b of BLOCKERS[s.set] ?? []) for (const a of actors) if (a.p[0] > b.x0 && a.p[0] < b.x1 && a.p[2] > b.z0 && a.p[2] < b.z1 && a.p[1] < b.top - 0.04) flag("block", `${a.who} stands inside ${b.name} (x ${a.p[0].toFixed(2)}, z ${a.p[2].toFixed(2)}): move the actor or declare the surface they stand on`);
      // 2a. camera against a character
      for (const a of actors) { const d = Math.hypot(...sub(c.pos, a.mid)); if (d < 0.9) flag("clear", `the camera is ${d.toFixed(2)} m from ${a.who}'s torso (a blind zoom into the body; keep at least 0.9 m)`); }
      // 2b. camera against / staring into a wall
      if (room) {
        const wd = Math.min(c.pos[0] - room.x0, room.x1 - c.pos[0], c.pos[2] - room.z0, room.z1 - c.pos[2]);
        if (wd < 0.3) flag("clear", `the camera is ${wd.toFixed(2)} m from a wall (keep at least 0.3 m)`);
        let tHit = Infinity;
        for (const [axis, plane] of [[0, room.x0], [0, room.x1], [2, room.z0], [2, room.z1]] as [number, number][]) { const t = (plane - c.pos[axis]) / (b.f[axis] || 1e-9); if (t > 0.05) tHit = Math.min(tHit, t); }
        if (tHit < 1.2) {
          const busy = actors.some((a) => { const q = project(c, b, a.mid); return q && Math.abs(q.x) < 0.45 && Math.abs(q.y) < 0.6; });
          const hasBadge = (s.props ?? []).some((q) => q.id === "freezeTimer");
          if (!busy && !hasBadge) flag("blind", `the view hits a wall ${tHit.toFixed(2)} m away with no character in the middle of the frame (a blind zoom)`);
        }
      }
      // 1. badge safe zone
      for (const q of s.props ?? []) {
        if (q.id !== "freezeTimer" || !q.hover) continue;
        const t0 = Math.min(...((q.steps ?? []) as { t?: number }[]).map((x) => x.t ?? 0), 0);
        if (tt < t0) continue;
        const who = actors.find((a) => a.who === q.hover!.who); if (!who) continue;
        const sc = (q.scale ?? 1), c0: V3 = [who.p[0], who.p[1] + who.h + (q.hover.lift ?? 0.3), who.p[2]], tc = norm(sub(c.pos, c0)), centre: V3 = [c0[0] + tc[0] * 0.35, c0[1] + tc[1] * 0.35, c0[2] + tc[2] * 0.35] /* Lane 4 pulls it 0.35 m toward the camera */, pr = project(c, b, centre);
        if (!pr) { flag("badge", `${q.hover.who}'s badge is behind the camera`); continue; }
        const hw = (0.45 * sc) / (pr.z * b.tanH * ASPECT), hh = (0.094 * sc) / (pr.z * b.tanH);
        if (Math.abs(pr.x) + hw > SAFE_X || pr.y + hh > SAFE_TOP || pr.y - hh < SAFE_BOTTOM) flag("badge", `${q.hover.who}'s badge (${q.variant}) clips the safe frame (centre ${pr.x.toFixed(2)}, ${pr.y.toFixed(2)}, half size ${hw.toFixed(2)} x ${hh.toFixed(2)})`);
      }
      // 3. foreground obstruction: the subject is the actor nearest the frame centre; another actor in front of it covering more than 15 % of the frame fails
      const proj = actors.map((a) => { const top = project(c, b, a.head), bot = project(c, b, a.p); if (!top || !bot) return null; const h = Math.abs(top.y - bot.y), w = h * 0.31;   /* half width in ndc: a 0.45 m wide card is about 0.35 of its height, and ndc x spans the 9:16 frame width */ return { a, z: top.z, cx: top.x, cy: (top.y + bot.y) / 2, w, h }; }).filter((x) => x !== null) as { a: (typeof actors)[0]; z: number; cx: number; cy: number; w: number; h: number }[];
      if (proj.length > 1) {
        const subj = proj.reduce((m, x) => (Math.hypot(x.cx, x.cy * 0.6) < Math.hypot(m.cx, m.cy * 0.6) ? x : m));
        for (const o of proj) {
          if (o === subj || o.z > subj.z - 0.3) continue;
          const cover = (Math.min(o.w * 2, 2) * Math.min(o.h, 2)) / 4;
          if (cover > 0.15 && Math.abs(o.cx - subj.cx) < o.w + subj.w) flag("fg", `${o.a.who} (not the subject) covers about ${(cover * 100).toFixed(0)} % of the frame in front of ${subj.a.who}`);
        }
      }
    }
    const names: Record<string, string> = { block: "actor inside furniture", clear: "camera clearance", blind: "blind zoom", badge: "badge safe zone", fg: "foreground obstruction" };
    for (const kind of Object.keys(first)) fails.push(`shot ${k + 1} (${s.set}): ${names[kind]}: ${first[kind]}${count[kind] > 1 ? ` (and ${count[kind] - 1} more sampled frames)` : ""}`);
  });
  void whereOf;
  return fails;
};

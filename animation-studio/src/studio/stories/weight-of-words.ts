// EPISODE 6: "The Weight of Words" (productions/weight-of-words/script.md): Engine 4 + 4.5 + cleanLook, FIVE Blender-baked vignettes (porch, bus stop, bakery, call center, balcony), no villains.
// Every mean word said to you adds ten pounds; only a kind word you BELIEVE takes ten off. Leo proves to Mom (340 lbs) with 34 dated true things in his notebook. Act 1: Morning Mood + the
// MyInstants pack (mi:vine-boom, mi:cartoon-slip, mi:record-scratch). Act 2/3: a 0.7 s silence drop into cry-instrumental and NO goofy SFX. The balcony flips from cold dusk to golden hour.
import type { Storyboard, Line } from "../story/types";
import { fovMm, blurMm } from "../engine4/camera";
import { type PlayMove } from "../engine4/motion";

type V = [number, number, number];
type Who = "narrator" | "leo" | "mom" | "tom" | "lee";
type Snd = [string, number, string, number?, number?][];
const S: [Who, string, Snd?][] = [
  /* 1 */ ["narrator", "In my world, every mean word said to you adds ten pounds. So why can't my mom, the kindest person I know, lift her coffee mug?", [["In", 1, "el_hit_boom", -4, 0], ["pounds.", 1, "el_counter_tick", -8, 0]]],
  /* 2 */ ["narrator", "Mean words stick. Ten pounds a word, and a little badge floats over your head to keep count.", [["badge", 1, "el_counter_tick", -8, 0]]],
  /* 3 */ ["narrator", "At the bus stop, the whole line took turns roasting Tom's haircut. Three jokes. Three laughs.", [["Three", 1, "el_counter_tick", -8, 0], ["jokes.", 1, "el_counter_tick", -8, 0], ["Three", 2, "mi:gasp", -6, 0.25]]],
  /* 4 */ ["tom", "Okay, okay! It's just hair!", []],
  /* 5 */ ["narrator", "Plus thirty pounds. Tom sank right into a puddle.", [["Plus", 1, "mi:vine-boom", 0, 0], ["sank", 1, "mi:cartoon-slip", 0, -0.05]]],
  /* 6 */ ["narrator", "Then I found out the secret from the one person who knew it: Mrs. Lee, the baker on the corner.", [["Mrs.", 1, "mi:pop", -4, 0]]],
  /* 7 */ ["lee", "A kind word takes ten pounds off, dear. Watch the scale.", [["Watch", 1, "el_counter_tick", -8, 0]]],
  /* 8 */ ["lee", "But only if they believe you. Nobody lifts a lie.", []],
  /* 9 */ ["narrator", "Tom dripped in, still heavy. So I tried it.", []],
  /* 10 */ ["leo", "Nice haircut, bro.", [["bro.", 1, "mi:record-scratch", 0, 0.05]]],
  /* 11 */ ["narrator", "The scale didn't move. Fake kindness weighs nothing. I wrote that in my notebook, like everything else.", [["notebook,", 1, "el_pen_scratch", -8, 0]]],
  /* 12 */ ["narrator", "Then I ran late, and Mom was standing there, so slowly. I snapped.", [["snapped.", 1, "el_hit_boom", -8, 0]]],
  /* 13 */ ["leo", "Why are you always so slow?", [["slow?", 1, "el_hit_boom", -6, 0.05]]],
  /* 14 */ ["narrator", "Two hundred ninety pounds. Ten pounds. From me.", [["Ten", 1, "el_counter_tick", -6, 0]]],
  /* 15 */ ["narrator", "That night she didn't come home. So I took her dinner to her second job.", []],
  /* 16 */ ["narrator", "A call center. One cubicle, one headset, and a stranger shouting in her ear.", []],
  /* 17 */ ["narrator", "Every shout, ten more pounds. Three hundred ten. Three hundred forty.", [["Three", 1, "el_counter_tick", -6, 0], ["Three", 2, "el_counter_tick", -6, 0]]],
  /* 18 */ ["narrator", "Red complaint slips piled on her desk. She thanked every caller.", [["slips", 1, "el_pen_scratch", -10, 0]]],
  /* 19 */ ["narrator", "Back home, she sat on the steps and couldn't stand up.", []],
  /* 20 */ ["leo", "You're the best mom!", []],
  /* 21 */ ["narrator", "Nothing happened. She didn't believe it anymore.", []],
  /* 22 */ ["narrator", "So I stopped telling her. I opened my notebook and read her the proof.", [["notebook", 1, "el_pen_scratch", -8, 0]]],
  /* 23 */ ["leo", "March fourteenth. You skipped dinner so I could have seconds. November twelfth. You walked home freezing so I could have your coat.", [["November", 1, "el_pen_scratch", -10, 0]]],
  /* 24 */ ["mom", "You... wrote that down?", []],
  /* 25 */ ["narrator", "Thirty-four true things. Ten pounds each. She believed every one.", [["Thirty-four", 1, "el_counter_tick", -6, 0], ["true", 1, "el_counter_tick", -6, 0], ["things.", 1, "el_counter_tick", -6, 0], ["Ten", 1, "el_counter_tick", -6, 0], ["pounds", 1, "el_counter_tick", -6, 0], ["each.", 1, "twinkle", -8, 0]]],
  /* 26 */ ["mom", "Huh. It's light.", [["light.", 1, "twinkle", -6, 0]]],
  /* 27 */ ["narrator", "Some words weigh a ton. The true ones can lift it.", []],
];
const GAP: Record<number, number> = { 15: 0.7, 24: 1.0 };   // dead air before L15 (the 0.7 s silence drop) and the 1 s false beat before L24

// ---- where everyone stands, per scene: [x, floor y (or surface top), z]
const POS: Record<string, Record<string, V>> = {
  porch: { mom: [-0.95, 0.35, -0.2], momDoor: [0.5, 0.35, -0.9], leo: [0.9, 0.23, 0.55], momStep: [-0.2, 0.23, 0.55], leoStep: [0.6, 0.11, 1.0] },
  bus: { tom: [0.15, 0.12, 0.0], kidA: [-0.9, 0.12, 0.3], kidB: [0.95, 0.12, 0.15], kidC: [-0.4, 0.12, -0.5], leo: [1.4, 0.12, 0.5] },
  bake: { lee: [0.55, 0, -1.75], leo: [0.3, 0, 0.1], tom: [-0.8, 0, 0.5] },
  call: { mom: [-0.15, 0.47, -1.05], leo: [1.0, 0, 2.15] },
  balc: { mom: [0.35, 0.42, -0.2], leo: [-0.5, 0, 0.2] },
};
const CROWN: Record<string, number> = { leo: 1.31, mom: 1.62, tom: 1.3, lee: 1.35, kidA: 1.3, kidB: 1.3, kidC: 1.3, momDoor: 1.62, momStep: 1.0, leoStep: 1.31 };
type C = Storyboard["shots"][number]["camera"];
type K = NonNullable<Storyboard["shots"][number]["actors"][number]["keys"]>;
const rad = Math.PI / 180;
const A = (pos: V, look: V, mm: number, o: { creep?: number; roll?: number } = {}): C => ({ move: "at" as const, pos, look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o }) as never;
type Opt = { creep?: number; roll?: number; at?: V };
const view = (sc: string, who: string, deg: number, d: number, mm: number, y: number | undefined, o: Opt = {}): C => {
  const p = o.at ?? POS[sc][who], H = (d * 24) / mm, centre = p[1] + CROWN[who] - 0.12 - 0.1 * H;
  return A([p[0] + Math.sin(deg * rad) * d, y ?? centre, p[2] + Math.cos(deg * rad) * d], [p[0], centre, p[2]], mm, o);
};
type Cut = [string | null, C, boolean?, number?];
type Face = [string, string?, number?];
type Ex = { keepFace?: boolean; sideMode?: "plank" | "hang" | "kneel"; flip?: boolean; at?: V; play?: PlayMove[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string; frozen?: boolean | { from?: number; to?: number }[]; airborne?: boolean; snaps?: NonNullable<Storyboard["shots"][number]["actors"][number]["snaps"]>; talk?: [number, number][] };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: "camera" as const, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.frozen !== undefined ? { frozen: ex.frozen } : {}), ...(ex.airborne ? { airborne: true } : {}), ...(ex.snaps ? { snaps: ex.snaps } : {}), ...(ex.talk ? { talk: ex.talk } : {}), ...(ex.sideMode ? { sideMode: ex.sideMode } : {}) };
};
type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
type Seg = { sc: string; amb: Amb; light?: Light; until?: { word: string; n?: number }; cuts: Cut[]; actors: ReturnType<typeof ac>[]; props?: PropS[]; shake?: (number | { word: string; n?: number })[]; shot?: Partial<Storyboard["shots"][number]> };
type Amb = string;
type Light = "day" | "night" | "interior";
const SHOW = [{ t: -1 }];
type St = ({ t: number } | { word: string; n?: number })[];
/** a Lane 4 overlay hovered on an actor: id, who, side, lift, steps, scale */
const COMIC = ["angerVein", "sweatDrop", "shockLines", "smugSparkle", "dripping"];
const ov = (id: string, who: string, side: 1 | -1, lift: number, steps: St = SHOW, scale = 0.75): PropS => ({ id, at: [0, 0, 0] as V, scale, hover: { who, side, lift: COMIC.includes(id) ? 0 : lift, ...(COMIC.includes(id) ? { part: "head" as const } : {}) }, steps }) as PropS;
/** nth global occurrence of a word (for the glitch anchors) */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'—-]/g, "");


// weight badge: a Lane 4 amber "N LBS" badge hovering over an actor (the freezeTimer rig, variant W<n>>W<m>...: one value per step)
const wb = (who: string, variant: string, steps: St, lift = 0.5, scale = 1.25): PropS => ({ id: "freezeTimer", variant, at: [0, 0, 0] as V, scale, hover: { who, side: 1 as const, lift }, steps }) as PropS;
const SEGS: Seg[][] = [
  /* 1 HOOK (porch): bird's-eye, then Mom straining at the mug under a bold 280 LBS badge; the mug is the Chekhov's gun (planted here, lifted at 2:03) */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", until: { word: "So" }, cuts: [[null, A([0.8, 4.4, 3.8], [0.0, 0.4, -0.4], 22, { creep: 0.1 })], ["every", A([0.4, 1.3, 2.2], [-0.8, 1.15, -0.3], 32, { creep: 0.08 })], ["ten", A([-0.95, 2.45, 1.4], [-0.95, 2.45, -0.2], 34, { creep: 0.05 })]],
      actors: [ac("porch", "mom", ["determined", "pained", 0.8], { gesture: "grab", keepFace: true, snaps: [{ word: "every", expr: "pained", hold: 0.8 }] })], props: [wb("mom", "W280", [{ word: "every" }], 0.55, 1.3)] },
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, A([0.2, 0.55, 2.1], [-0.95, 1.3, -0.2], 24, { creep: 0.06 })], ["kindest", view("porch", "mom", 15, 2.2, 36, undefined, { creep: 0.06 })], ["lift", A([-0.95, 1.3, 0.0], [-1.31, 1.2, -0.55], 75, { creep: 0.04 })]],
      actors: [ac("porch", "mom", ["pained", "sad", 1.5], { gesture: "hang", slump: 0.5, keepFace: true, snaps: [{ word: "kindest", expr: "sad", hold: 0.9 }] })], props: [wb("mom", "W280", SHOW, 0.55, 1.3)], shake: [{ word: "lift" }] as never }],
  /* 2 the rule: the badge keeps count */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, view("porch", "mom", -15, 2.4, 32, undefined, { creep: 0.08 })], ["Ten", A([-0.95, 2.45, 1.4], [-0.95, 2.45, -0.2], 34, { creep: 0.05 })], ["badge", A([1.4, 1.5, 2.6], [-0.4, 1.3, -0.3], 28, { creep: 0.08 })]],
      actors: [ac("porch", "mom", ["sad", "pained", 1.5], { gesture: "grab", keepFace: true })], props: [wb("mom", "W280", SHOW, 0.55, 1.3)] }],
  /* 3 bus stop: the line roasts Tom (his badge ticks up: 10, 20, 30) */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([2.2, 1.7, 3.9], [0.0, 1.1, -0.6], 24, { creep: 0.1 })], ["roasting", view("bus", "tom", -15, 2.4, 40, undefined, { creep: 0.06 })], ["Three", A([-1.6, 1.3, 1.9], [-0.1, 1.2, 0.1], 35, { creep: 0.06 })], ["laughs.", view("bus", "tom", 20, 2.0, 50, undefined, { creep: 0.05 })]],
      actors: [ac("bus", "tom", ["smile", "embarrassed", 1.6], { keepFace: true, snaps: [{ word: "Three", expr: "embarrassed", hold: 0.8 }] }), ac("bus", "kidA", ["laugh"]), ac("bus", "kidB", ["laugh"]), ac("bus", "kidC", ["laugh"])],
      props: [wb("tom", "W0>W10>W20>W30", [{ word: "roasting" }, { word: "jokes." }, { word: "Three", n: 2 }, { word: "laughs." }], 0.5, 1.2)] }],
  /* 4 Tom: it's just hair */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, view("bus", "tom", 10, 2.0, 55, undefined, { creep: 0.06 })], ["just", A([0.9, 1.3, 1.6], [0.15, 1.3, 0.0], 45, { creep: 0.05 })]],
      actors: [ac("bus", "tom", ["shock", "pained", 0.8], { keepFace: true, snaps: [{ word: "Okay,", expr: "shock", hold: 0.6 }] })], props: [wb("tom", "W30", SHOW, 0.5, 1.2), ov("shockLines", "tom", 1, 0.0, [{ word: "Okay," }])] }],
  /* 5 Plus thirty: Tom sinks into the puddle */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", until: { word: "sank" }, cuts: [[null, A([0.5, 1.25, 1.4], [0.15, 1.5, 0.0], 50, { creep: 0.05 })], ["thirty", view("bus", "tom", -25, 2.2, 45, undefined, { creep: 0.05 })]],
      actors: [ac("bus", "tom", ["pained", "sad", 0.6], { keepFace: true, slump: 0.4 })], props: [wb("tom", "W30", SHOW, 0.5, 1.2)], shake: [{ word: "Plus" }] as never },
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([-0.3, 0.3, 1.5], [0.15, 0.5, 0.0], 30, { creep: 0.05 })], ["puddle.", A([0.7, 1.4, 1.2], [0.15, 0.12, 0.0], 55, { creep: 0.04 })]],
      actors: [ac("bus", "tom", ["sad"], { keepFace: true, slump: 0.9 })], props: [wb("tom", "W30", SHOW, 0.3, 1.2)] }],
  /* 6 Mrs. Lee, the baker: the bakery is the only warm, sunlit room before the end */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([1.6, 1.55, 2.6], [0.1, 1.1, -0.9], 22, { creep: 0.1 })], ["Mrs.", A([0.1, 1.4, 1.0], [0.55, 1.35, -1.75], 42, { creep: 0.06 })], ["baker", A([-0.6, 1.3, 1.4], [0.5, 1.2, -1.0], 32, { creep: 0.06 })]],
      actors: [ac("bake", "lee", ["smile"], { gesture: "present", keepFace: true, snaps: [{ word: "Mrs.", expr: "smile", hold: 1.0 }] }), ac("bake", "leo", ["smile"], { keepFace: true })] }],
  /* 7 the secret: a kind word takes ten pounds off (the brass scale, an extreme close-up) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.15, 1.4, 0.9], [0.55, 1.4, -1.75], 42, { creep: 0.05 })], ["off,", A([0.4, 1.35, 0.9], [0.55, 1.35, -1.75], 55, { creep: 0.05 })], ["Watch", A([0.98, 1.38, 0.2], [0.78, 1.32, -0.8], 85, { creep: 0.04 })]],
      actors: [ac("bake", "lee", ["smile", "determined", 1.5], { gesture: "present", keepFace: true, snaps: [{ word: "Watch", expr: "determined", hold: 0.9 }] })] }],
  /* 8 only if they believe you */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.3, 1.4, 0.9], [0.55, 1.4, -1.75], 48, { creep: 0.05 })], ["Nobody", view("bake", "leo", 25, 2.0, 50, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "lee", ["stern", "smile", 2.0], { gesture: "hips", keepFace: true, snaps: [{ word: "Nobody", expr: "stern", hold: 0.8 }] }), ac("bake", "leo", ["thinking"], { keepFace: true })] }],
  /* 9 Tom drips in, still heavy */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([1.2, 1.5, 2.5], [-0.3, 1.1, 0.3], 26, { creep: 0.08 })], ["heavy,", view("bake", "tom", 20, 2.2, 45, undefined, { creep: 0.05 })], ["So", view("bake", "leo", -25, 2.0, 55, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 }), ac("bake", "leo", ["suspicious", "determined", 1.5], { keepFace: true }), ac("bake", "lee", ["neutral"], { keepFace: true })], props: [wb("tom", "W30", SHOW, 0.5, 1.2), ov("dripping", "tom", 1, 0.0, SHOW)] }],
  /* 10 the sarcastic compliment (record-scratch) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, view("bake", "leo", 15, 1.9, 60, undefined, { creep: 0.05 })], ["bro.", A([0.9, 1.4, 0.3], [0.78, 1.35, -0.8], 70, { creep: 0.03 }), true]],
      actors: [ac("bake", "leo", ["smile", "suspicious", 0.6], { keepFace: true, snaps: [{ word: "Nice", expr: "wink", hold: 0.9 }] }), ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 })], props: [wb("tom", "W30", SHOW, 0.5, 1.2)], shake: [{ word: "bro." }] as never }],
  /* 11 the scale does not move; Leo writes it in the notebook (the notebook is planted: Chekhov's gun 3) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", until: { word: "I" }, cuts: [[null, A([0.98, 1.38, 0.2], [0.78, 1.32, -0.8], 85, { creep: 0.02 })], ["Fake", view("bake", "leo", 20, 1.9, 55, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["suspicious", "sad", 1.5], { keepFace: true }), ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 })], props: [wb("tom", "W30", SHOW, 0.5, 1.2)] },
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.9, 1.2, 1.9], [0.3, 1.0, 0.1], 36, { creep: 0.03 })], ["everything", view("bake", "lee", 10, 2.4, 40, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["thinking", "determined", 1.2], { gesture: "hold", hold: "notebook", keepFace: true }), ac("bake", "lee", ["smile"], { keepFace: true })] }],
  /* 12 porch again, overcast morning: Leo runs late and Mom stands slowly at the door */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", until: { word: "I", n: 2 }, cuts: [[null, A([1.6, 1.0, 3.0], [0.3, 1.0, 0.4], 30, { creep: 0.08 })], ["Mom", A([1.3, 1.5, 1.7], [0.5, 1.3, -0.9], 35, { creep: 0.06 })]],
      actors: [ac("porch", "leo", ["determined"], { at: [1.5, 0.0, 2.4], walk: { to: [0.7, 0.23, 0.6], t0: 0.0, t1: 1.8, mode: "run", view: "back" } }), ac("porch", "momDoor", ["tired"], { keepFace: true })], props: [wb("momDoor", "W280", SHOW, 0.5, 1.2)] },
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, view("porch", "leo", -20, 1.8, 55, undefined, { creep: 0.05 })]],
      actors: [ac("porch", "leo", ["angry"], { keepFace: true, snaps: [{ word: "snapped.", expr: "angry", hold: 1.0 }] }), ac("porch", "momDoor", ["tired"], { keepFace: true })], props: [wb("momDoor", "W280", SHOW, 0.5, 1.2)] }],
  /* 13 "Why are you always so slow?" */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, view("porch", "leo", 20, 1.8, 55, undefined, { creep: 0.04 })], ["slow?", view("porch", "momDoor", -20, 2.0, 50, undefined, { creep: 0.04 })]],
      actors: [ac("porch", "leo", ["angry"], { keepFace: true, snaps: [{ word: "slow?", expr: "angry", hold: 1.0 }] }), ac("porch", "momDoor", ["tired", "sad", 1.4], { keepFace: true })], props: [wb("momDoor", "W280", SHOW, 0.5, 1.2), ov("sweatDrop", "leo", -1, 0.0, [{ word: "slow?" }])], shake: [{ word: "slow?" }] as never }],
  /* 14 290 lbs: ten pounds, from me */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, A([0.5, 2.5, 1.6], [0.5, 2.5, -0.9], 36, { creep: 0.04 })], ["Ten", A([0.5, 2.5, 1.5], [0.5, 2.5, -0.9], 42, { creep: 0.03 }), true], ["From", view("porch", "leo", 25, 1.9, 55, undefined, { creep: 0.05 })]],
      actors: [ac("porch", "leo", ["pained", "sad", 1.2], { keepFace: true }), ac("porch", "momDoor", ["sad"], { keepFace: true })], props: [wb("momDoor", "W280>W290", [{ t: -1 }, { word: "Ten" }], 0.5, 1.4)], shake: [{ word: "Ten" }] as never }],
  /* ---------------- ACT 2: silence drop, then Cry; no goofy SFX ---------------- */
  /* 15 that night: the porch at night, then the call center through the glass */ [
    { sc: "porch", amb: "elb_house_night", light: "night", until: { word: "So" }, cuts: [[null, A([1.4, 1.6, 3.4], [0.2, 1.0, -0.5], 26, { creep: 0.1 })], ["didn't", A([1.0, 1.5, 2.5], [0.7, 1.0, -0.2], 28, { creep: 0.06 })]],
      actors: [ac("porch", "leo", ["sad", "worried", 1.5], { at: [0.9, 0.23, 0.55], keepFace: true, hold: "burger" })].map((a) => a) },
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([0.5, 1.4, 2.8], [-0.2, 1.15, -1.0], 28, { creep: 0.08 })], ["dinner", A([1.0, 1.3, 2.7], [-0.15, 1.2, -1.05], 38, { creep: 0.06 })]],
      actors: [ac("call", "mom", ["tired"], { keepFace: true, gesture: "talk" }), ac("call", "leo", ["sad"], { keepFace: true })] }],
  /* 16 the call center: window_frame through the glass partition */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([0.7, 1.35, 2.6], [-0.15, 1.2, -1.05], 30, { creep: 0.06 })], ["headset,", A([0.5, 1.05, -0.8], [0.5, 0.92, -1.62], 85, { creep: 0.03 })], ["shouting", A([0.25, 1.25, 0.3], [-0.15, 1.2, -1.05], 50, { creep: 0.04 })]],
      actors: [ac("call", "mom", ["tired", "pained", 1.5], { keepFace: true, gesture: "talk", snaps: [{ word: "shouting", expr: "pained", hold: 1.2 }] }), ac("call", "leo", ["sad"], { keepFace: true })], props: [wb("mom", "W290", [{ t: 0.3 }], 0.55, 1.2)] }],
  /* 17 every shout, ten more pounds: 310, 340 */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([0.3, 1.25, 0.3], [-0.15, 1.2, -1.05], 50, { creep: 0.04 })], ["Three", A([-0.15, 2.3, 0.6], [-0.15, 2.25, -1.05], 36, { creep: 0.03 })], ["forty.", A([0.4, 1.3, 0.4], [-0.15, 1.15, -1.05], 45, { creep: 0.04 }), true]],
      actors: [ac("call", "mom", ["pained", "sad", 1.5], { keepFace: true, gesture: "talk", slump: 0.4 })], props: [wb("mom", "W290>W310>W340", [{ t: -1 }, { word: "Three" }, { word: "Three", n: 2 }], 0.6, 1.4)] }],
  /* 18 the red complaint slips (a clean flat-lay: no UI on the paper), then Mom thanks the caller */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([-0.9, 1.9, -1.69], [-0.9, 0.77, -1.7], 38, { creep: 0.02 })], ["She", A([0.3, 1.25, 0.3], [-0.15, 1.15, -1.05], 50, { creep: 0.04 })], ["caller.", A([0.9, 1.3, 2.5], [-0.15, 1.2, -1.05], 36, { creep: 0.06 })]],
      actors: [ac("call", "mom", ["tired", "smile", 1.8], { keepFace: true, gesture: "talk", slump: 0.4 }), ac("call", "leo", ["sad"], { keepFace: true })], props: [wb("mom", "W340", [{ word: "She" }], 0.6, 1.3)] }],
  /* 19 back home, night: Mom on the steps (high angle: defeated) */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, A([-0.2, 2.3, 2.4], [-0.2, 0.7, 0.55], 35, { creep: 0.06 })], ["couldn't", view("porch", "momStep", 15, 2.0, 50, undefined, { creep: 0.05 })]],
      actors: [ac("porch", "momStep", ["tired", "sad", 1.5], { mode: "sit", keepFace: true, slump: 0.8 })], props: [wb("momStep", "W340", SHOW, 0.5, 1.3)] }],
  /* 20 "You're the best mom!" */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, A([0.9, 0.9, 1.9], [0.6, 0.95, 1.0], 45, { creep: 0.05 })], ["mom!", view("porch", "momStep", -15, 1.9, 55, undefined, { creep: 0.04 })]],
      actors: [ac("porch", "leoStep", ["pained", "sad", 1.0], { keepFace: true, gesture: "spread" }), ac("porch", "momStep", ["tired"], { mode: "sit", keepFace: true, slump: 0.8 })], props: [wb("momStep", "W340", SHOW, 0.5, 1.3)] }],
  /* 21 nothing happened (the badge does not move) */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, A([-0.2, 1.85, 1.6], [-0.2, 1.85, 0.4], 36, { creep: 0.03 })], ["She", view("porch", "momStep", 10, 1.8, 60, undefined, { creep: 0.04 })]],
      actors: [ac("porch", "momStep", ["sad"], { mode: "sit", keepFace: true, slump: 0.9 }), ac("porch", "leoStep", ["sad"], { keepFace: true })], props: [wb("momStep", "W340", SHOW, 0.5, 1.5)] }],
  /* ---------------- ACT 3: the balcony; cold dusk, then the golden-hour flip ---------------- */
  /* 22 the notebook (Chekhov's gun pays off): Leo opens it on the table, a flat-lay of the page */ [
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, A([0.4, 1.45, 2.6], [0.1, 0.9, -0.5], 26, { creep: 0.08 })], ["notebook", A([-0.1, 1.2, 1.2], [-0.5, 1.2, 0.2], 50, { creep: 0.04 })], ["proof.", A([0.9, 1.5, -0.499], [0.9, 0.66, -0.5], 35, { creep: 0.02 })]],
      actors: [ac("balc", "mom", ["sad"], { mode: "sit", keepFace: true, slump: 0.7 }), ac("balc", "leo", ["determined"], { gesture: "read", hold: "notebook", keepFace: true })], props: [wb("mom", "W340", SHOW, 0.5, 1.3), { id: "answerSheet", variant: "notebook", at: [0.9, 0.64, -0.5], scale: 1.2, steps: [{ word: "proof." }] } as PropS] }],
  /* 23 reading two of the 34 dated truths */ [
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, A([0.0, 1.35, 1.5], [0.2, 1.1, 0.0], 40, { creep: 0.04 })], ["November", view("balc", "mom", 20, 1.9, 55, undefined, { creep: 0.04 })], ["freezing", A([-0.2, 1.25, 1.2], [-0.5, 1.2, 0.2], 50, { creep: 0.04 })]],
      actors: [ac("balc", "leo", ["determined", "sad", 3.0], { gesture: "read", hold: "notebook", keepFace: true }), ac("balc", "mom", ["sad", "pained", 3.5], { mode: "sit", keepFace: true, slump: 0.6 })], props: [wb("mom", "W340", SHOW, 0.5, 1.3)] }],
  /* 24 the one-second false beat, then Mom: "You wrote that down?" */ [
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, A([0.35, 1.9, 1.5], [0.35, 1.9, -0.2], 34, { creep: 0.02 })], ["You...", view("balc", "mom", 10, 1.7, 65, undefined, { creep: 0.03 })]],
      actors: [ac("balc", "mom", ["sad", "relief", 1.2], { mode: "sit", keepFace: true, slump: 0.7, snaps: [{ word: "You...", expr: "relief", hold: 1.8 }] })], props: [wb("mom", "W340", SHOW, 0.5, 1.5)] }],
  /* 25 thirty-four true things: the badge counts down, and the light flips to golden hour (a 0.5 s dissolve) */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", until: { word: "Ten" }, cuts: [[null, A([0.9, 1.45, 2.6], [0.0, 0.9, -0.9], 26, { creep: 0.1 })], ["true", view("balc", "mom", 25, 1.9, 50, undefined, { creep: 0.05 })]],
      actors: [ac("balc", "mom", ["relief", "smile", 1.5], { mode: "sit", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })], props: [wb("mom", "W340>W270>W200", [{ t: -1 }, { word: "true" }, { word: "things." }], 0.5, 1.4)], shot: { transition: "dissolve" } as never },
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, A([0.35, 2.4, 1.5], [0.35, 2.4, -0.2], 34, { creep: 0.03 })], ["each.", A([0.0, 1.3, 1.9], [0.35, 1.2, -0.2], 36, { creep: 0.05 })]],
      actors: [ac("balc", "mom", ["smile", "smile_closed", 1.5], { mode: "sit", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })], props: [wb("mom", "W130>W60>W0", [{ t: -1 }, { word: "Ten" }, { word: "each." }], 0.5, 1.5)] }],
  /* 26 Mom lifts the chipped mug (the Chekhov's gun lands) */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, A([0.1, 0.5, 1.5], [0.35, 1.4, -0.2], 28, { creep: 0.06 })], ["light.", A([0.35, 1.55, 0.9], [0.35, 1.65, -0.2], 70, { creep: 0.03 })]],
      actors: [ac("balc", "mom", ["relief", "smile", 0.8], { mode: "sit", gesture: "raiseHand", hold: "coffeeMugHeld", keepFace: true, snaps: [{ word: "light.", expr: "smile", hold: 1.5 }] })], props: [wb("mom", "W0", SHOW, 0.55, 1.4)] }],
  /* 27 the last line: the golden balcony */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, A([0.9, 1.4, 2.6], [0.0, 0.9, -0.9], 26, { creep: 0.1 })], ["true", A([-0.5, 0.45, 1.7], [0.35, 1.2, -0.2], 30, { creep: 0.06 })]],
      actors: [ac("balc", "mom", ["smile", "smile_closed", 2.0], { mode: "sit", gesture: "raiseHand", hold: "coffeeMugHeld", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })] }],
];

const SETLIGHT: Record<string, string> = { porch: "e4Porch", bus: "e4BusStop", bake: "e4Bakery", call: "e4CallCenter", balc: "e4Balcony" };
const beatsOf = (cuts: Cut[]) => cuts.length < 2 ? {} : { cams: cuts.map(([wd, cam, sw, gl], j) => (j === 0 ? { t: 0, ...cam, blockOk: true } : { word: wd!.split("#")[0], n: Number(wd!.split("#")[1] ?? 1), ...cam, ...(sw ? { swoop: 0.3 } : gl ? { glide: gl } : { cut: true }), blockOk: true })) } as { cams: NonNullable<Storyboard["shots"][number]["cams"]> };
const tokIdx = (text: string, word: string, n = 1) => { const toks = text.split(/\s+/).map(norm), key = norm(word); const ex = toks.map((t, i) => (t === key ? i : -1)).filter((i) => i >= 0); const pre = toks.map((t, i) => (t.startsWith(key) ? i : -1)).filter((i) => i >= 0); return (ex.length >= n ? ex : pre)[n - 1] ?? 0; };
const shotsOf = () => S.flatMap(([w0, text, snd], i) => {
  const segs = SEGS[i], toks = text.split(/\s+/).filter(Boolean), starts = segs.map((_, j) => (j === 0 ? 0 : tokIdx(text, segs[j - 1].until!.word, segs[j - 1].until!.n ?? 1)));
  return segs.map((sg, j) => {
    const from = starts[j], to = j + 1 < segs.length ? starts[j + 1] : toks.length, slice = toks.slice(from, to).join(" ");
    const mine = (snd ?? []).flatMap(([word, n, name, gain, delay]) => {
      const key = norm(word), nt = toks.map(norm), ex = nt.map((t, q) => (t === key ? q : -1)).filter((q) => q >= 0), pre = nt.map((t, q) => (t.startsWith(key) ? q : -1)).filter((q) => q >= 0), L = ex.length >= n ? ex : pre, k = L[n - 1] ?? 0;
      if (k < from || k >= to) return [];
      return [{ word, n: L.filter((q) => q >= from && q <= k).length, name, ...(gain ? { gain } : {}), ...(delay ? { delay } : {}) }];
    });
    const last = j === segs.length - 1, say = { text: slice, who: w0, ...(j === 0 && GAP[i + 1] ? { gap: GAP[i + 1] } : {}) } as Line;
    return { set: SETLIGHT[sg.sc], light: sg.light ?? "interior", ambience: sg.amb, camera: sg.cuts[0][1], ...beatsOf(sg.cuts), say, hold: last ? 0.05 : 0,
      props: sg.props ?? [], actors: sg.actors, ...(mine.length ? { sfx: mine } : {}), ...(sg.shake ? { shake: sg.shake } : {}), ...(sg.shot ?? {}), note: `${w0}: ${slice}` } as Storyboard["shots"][number];
  });
});


export const WEIGHT_OF_WORDS: Storyboard = {
  id: "weight-of-words", title: "The Weight of Words",
  cast: { leo: "leoHood", mom: "mum", momDoor: "mum", momStep: "mum", leoStep: "leoHood", tom: "kidB", lee: "mrsLee", kidA: "kidA", kidB: "kidD", kidC: "kidF" },
  voice: "leo", voices: { leo: "leo", mom: "animMom", tom: "animTom", lee: "animMrsLee" }, narration: "continuous",
  captionStyle: "viral", captionKeys: ["ten", "pounds", "believe", "heavy", "true", "light", "mom", "proof", "340", "lift", "weigh"],
  // Act 1 (0:00-1:05): Morning Mood + the MyInstants pack; Act 2/3: a 0.7 s silence drop into cry-instrumental (the cut falls 0.7 s before "That" in L15, which has 0.7 s of dead air) and no mi: clips
  music: { file: "morning-mood", gain: 0 },
  musicSwitch: { at: { word: "That", n: 2 }, offset: -0.7, track: "cry-instrumental", transition: "silenceDrop", silence: 0.7, fadeDuration: 0.5 },
  crowdSfx: false, wordSfxMap: { lie: null, six: null, seven: null, hit: null },
  engine: 4, engine45: true, cleanLook: true, motionBlur: true, controlledBlur: true,
  springWords: ["ten", "believe", "Nothing", "light", "true", "Plus"],
  blurIn: { dur: 0.45, px: 14 },
  glitch: [{ word: "That", n: 2 }, { word: "stopped" }],
  clarity: {
    premise: "In a world where every mean word said to you adds ten pounds, Leo learns that only a kind word you believe takes ten off, and lifts the 340 pounds of other people's words (and one of his own) off his mom by reading her 34 dated true things from his notebook.",
    facts: [
      { fact: "every mean word said to you adds ten pounds", said: "every mean word said to you adds ten pounds" },
      { fact: "a badge floats over your head to keep count", said: "a little badge floats over your head to keep count" },
      { fact: "a kind word takes ten pounds off", said: "A kind word takes ten pounds off, dear" },
      { fact: "but only if you believe it", said: "only if they believe you. Nobody lifts a lie" },
      { fact: "Leo added ten pounds to his mom", said: "Two hundred ninety pounds. Ten pounds. From me" },
      { fact: "Mom's second job adds ten pounds per shout", said: "Every shout, ten more pounds. Three hundred ten. Three hundred forty" },
      { fact: "a plain compliment fails because she no longer believes it", said: "Nothing happened. She didn't believe it anymore" },
      { fact: "the proof: 34 true things, ten pounds each", said: "Thirty-four true things" },
    ],
  },
  shots: shotsOf(),
};

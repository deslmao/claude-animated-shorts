// EPISODE 6: "The Weight of Words" (productions/weight-of-words/script.md): Engine 4 + 4.5 + cleanLook, FIVE Blender-baked vignettes (porch, bus stop, bakery, call center, balcony), no villains.
// Every mean word said to you adds ten pounds; only a kind word you BELIEVE takes ten off. Leo proves to Mom (340 lbs) with 34 dated true things in his notebook. Act 1: Morning Mood + the
// MyInstants pack (mi:vine-boom, mi:cartoon-slip, mi:record-scratch). Act 2/3: a 0.7 s silence drop into cry-instrumental and NO goofy SFX. The balcony flips from cold dusk to golden hour.
import type { Storyboard, Line } from "../story/types";
import { fovMm, blurMm } from "../engine4/camera";
import { type PlayMove } from "../engine4/motion";

type V = [number, number, number];
type Who = "narrator" | "leo" | "mom" | "tom" | "lee";
type Snd = [string, number, string, number?, number?][];
type Ex6 = { context?: { before?: string; after?: string }; pauses?: { after: string; n?: number; s: number }[] };
const S: [Who, string, Snd?, Ex6?][] = [
  /* 1 */ ["narrator", "In my world, every mean word said to you adds ten pounds. So why can't my mom, the kindest person I know, lift her coffee mug?", [["In", 1, "el_hit_boom", -4, 0], ["adds", 1, "mi:vine-boom", -3, 0], ["pounds.", 1, "el_counter_tick", -8, 0]]],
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
  /* 14 */ ["mom", "I'm sorry, honey... I'm trying my best.", [], { context: { before: "She answered softly, tired, almost whispering:" } }],
  /* 15 */ ["leo", "Just shut up, Mom.", [["up,", 1, "el_hit_sub", -2, 0]], { context: { before: "He snapped, cold and harsh:" } }],
  /* 16 */ ["narrator", "Three hundred pounds. Twenty of it... was mine.", [["Twenty", 1, "el_counter_tick", -6, 0]]],
  /* 17 */ ["narrator", "That night she didn't come home. So I took her dinner to her second job.", []],
  /* 18 */ ["narrator", "A call center. One cubicle, one headset, and a stranger shouting in her ear.", [["shouting", 1, "el_caller_shout1", -10, 0]]],
  /* 19 */ ["narrator", "Every shout, ten more pounds... Three hundred ten... Three hundred twenty... Three hundred thirty.", [["Three", 1, "el_caller_shout2", -10, -0.35], ["Three", 2, "el_caller_shout3", -10, -0.35], ["Three", 3, "el_caller_shout1", -10, -0.35]], { pauses: [{ after: "pounds", s: 0.5 }, { after: "ten", n: 2, s: 0.55 }, { after: "twenty", s: 0.55 }] }],
  /* 20 */ ["mom", "I understand, sir. Thank you for calling.", [], { context: { before: "She wiped her eye and said into the mic, soft and polite:" } }],
  /* 21 */ ["narrator", "Red complaint slips piled on her desk. She thanked every caller anyway. Three hundred forty.", [["slips", 1, "el_pen_scratch", -10, 0], ["forty.", 1, "el_counter_tick", -6, 0]]],
  /* 22 */ ["narrator", "Back home, she sat on the steps and couldn't stand up.", []],
  /* 23 */ ["leo", "You're the best mom!", []],
  /* 24 */ ["narrator", "Nothing happened. She didn't believe it anymore.", []],
  /* 25 */ ["narrator", "So I stopped telling her. I opened my notebook and read her the proof.", [["notebook", 1, "el_pen_scratch", -8, 0]]],
  /* 26 */ ["narrator", "March fourteenth. You skipped dinner so I could have seconds. November twelfth. You walked home freezing so I could have your coat.", [["March", 1, "el_pen_scratch", -10, 0], ["November", 1, "el_pen_scratch", -10, 0]]],
  /* 27 */ ["mom", "You... wrote that down?", []],
  /* 28 */ ["leo", "I'm sorry for calling you slow, Mom... you're the best mom I could ever ask for.", [], { context: { before: "He said it softly, sincere, his voice cracking:" } }],
  /* 29 */ ["narrator", "Thirty-four true things. Ten pounds each. She believed every one.", [["Thirty-four", 1, "el_counter_tick", -6, 0], ["true", 1, "el_counter_tick", -6, 0], ["things.", 1, "el_counter_tick", -6, 0], ["Ten", 1, "el_counter_tick", -6, 0], ["pounds", 1, "el_counter_tick", -6, 0], ["each.", 1, "twinkle", -8, 0]]],
  /* 30 */ ["mom", "Huh. It's light.", [["light.", 1, "twinkle", -6, 0]]],
  /* 31 */ ["narrator", "Some words weigh a ton. The true ones can lift it.", []],
];
const GAP: Record<number, number> = { 17: 0.7, 19: 0.5, 21: 0.4, 27: 1.0, 28: 0.4 };   // dead air before L17 (the 0.7 s silence drop), breathing room around the shouts, and the 1 s false beat before L27

// ---- where everyone stands, per scene: [x, floor y (or surface top), z]
const POS: Record<string, Record<string, V>> = {
  porch: { mom: [-0.7, 0.35, -0.15], momDoor: [0.65, 0.35, -0.85], leo: [0.9, 0.23, 0.55], momStep: [-0.2, 0.23, 0.55], leoStep: [0.6, 0.11, 1.0] },
  bus: { tom: [0.15, 0.12, 0.0], kidA: [-0.95, 0.12, 0.15], kidB: [-0.8, 0.12, 0.8], kidC: [-1.25, 0.12, -0.4], leo: [1.4, 0.12, 0.5] },
  bake: { lee: [0.55, 0, -1.75], leo: [-0.45, 0, 0.2], tom: [0.45, 0, 0.7] },
  call: { mom: [-0.15, 0.47, -1.05], leo: [1.0, 0, 2.15] },
  balc: { mom: [0.35, 0.42, -0.2], leo: [-0.5, 0, 0.2] },
};
const CROWN: Record<string, number> = { leo: 1.31, mom: 1.62, tom: 1.3, lee: 1.35, kidA: 1.3, kidB: 1.3, kidC: 1.3, momDoor: 1.62, momStep: 1.0, leoStep: 1.31 };
type C = Storyboard["shots"][number]["camera"];
type K = NonNullable<Storyboard["shots"][number]["actors"][number]["keys"]>;
const rad = Math.PI / 180;
const A = (pos: V, look: V, mm: number, o: { creep?: number; roll?: number } = {}): C => ({ move: "at" as const, pos, look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o }) as never;
type Opt = { creep?: number; roll?: number; at?: V; sit?: boolean; dy?: number };
const view = (sc: string, who: string, deg: number, d: number, mm: number, y: number | undefined, o: Opt = {}): C => {
  const p = o.at ?? POS[sc][who], H = (d * 24) / mm, centre = p[1] + CROWN[who] - 0.12 - 0.1 * H;
  return A([p[0] + Math.sin(deg * rad) * d, y ?? centre, p[2] + Math.cos(deg * rad) * d], [p[0], centre, p[2]], mm, o);
};
const GC = (who: string) => (/^(leo|tom|kid)/i.test(who) ? 1.3 : 1.8);
/** a badge-medium camera: waist-up on an actor with room above the head for the weight badge (the badge must stay inside the safe frame) */
const bm = (sc: string, who: string, deg: number, d: number, mm: number, o: Opt = {}): C => { const p = o.at ?? POS[sc][who], ly = p[1] + (o.sit ? 1.15 : GC(who)) - 0.28; return A([p[0] + Math.sin(deg * rad) * d, ly + 0.08 + (o.dy ?? 0), p[2] + Math.cos(deg * rad) * d], [p[0], ly, p[2]], mm, o); };
/** a call-centre headset worn on the head */
const hs = (who: string): PropS => ({ id: "headsetWorn", at: [0, 0, 0] as V, scale: 1, hover: { who, side: 1 as const, lift: 0, part: "head" as const }, steps: SHOW }) as PropS;
/** red sound-wave bursts out of an actor's headset earcup, one per step (one per shout) */
const waves = (who: string, steps: St): PropS => ({ id: "soundWaves", at: [0, 0, 0] as V, scale: 1, hover: { who, side: 1 as const, lift: 0, part: "head" as const }, steps }) as PropS;
/** the flashback grade: a warm sepia wash with a soft vignette over the whole frame */
const veil = (): PropS => ({ id: "freezeTint", variant: "memory", at: [0, 0, 0] as V, scale: 1, steps: SHOW }) as PropS;
type Cut = [string | null, C, boolean?, number?];
type Face = [string, string?, number?];
type Ex = { keepFace?: boolean; sideMode?: "plank" | "hang" | "kneel"; flip?: boolean; at?: V; play?: PlayMove[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string; frozen?: boolean | { from?: number; to?: number }[]; airborne?: boolean; snaps?: NonNullable<Storyboard["shots"][number]["actors"][number]["snaps"]>; talk?: [number, number][]; impactPop?: NonNullable<Storyboard["shots"][number]["actors"][number]["impactPop"]>; weightSlump?: NonNullable<Storyboard["shots"][number]["actors"][number]["weightSlump"]> };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: "camera" as const, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.frozen !== undefined ? { frozen: ex.frozen } : {}), ...(ex.airborne ? { airborne: true } : {}), ...(ex.snaps ? { snaps: ex.snaps } : {}), ...(ex.talk ? { talk: ex.talk } : {}), ...(ex.impactPop ? { impactPop: ex.impactPop } : {}), ...(ex.weightSlump ? { weightSlump: ex.weightSlump } : {}), ...(ex.sideMode ? { sideMode: ex.sideMode } : {}) };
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
  /* 1 HOOK: Mom straining under 280 LBS beside the table with the chipped mug (planted), a literal +10 lbs demonstration at the bus stop, then the mug in extreme close-up */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", until: { word: "every" }, cuts: [[null, A([1.2, 3.4, 3.3], [-0.45, 0.8, -0.3], 24, { creep: 0.08 })]],
      actors: [ac("porch", "mom", ["determined", "pained", 0.6], { gesture: "grab", keepFace: true })], props: [wb("mom", "W280", SHOW, 0.4, 1.0)] },
    { sc: "bus", amb: "elb_court_rain", light: "interior", until: { word: "So" }, cuts: [[null, A([1.9, 1.5, 3.7], [-0.1, 1.1, 0.1], 26, { creep: 0.06 })], ["mean", A([-1.5, 1.3, 3.1], [0.2, 1.2, 0.1], 30, { creep: 0.05 })], ["adds", A([1.4, 1.6, 3.2], [0.45, 1.1, 0.0], 32, { creep: 0.05 })]],
      actors: [ac("bus", "kidA", ["neutral", "angry", 0.5], { at: [-0.85, 0.12, 0.2], gesture: "talk", keepFace: true }), ac("bus", "kidB", ["smile", "pained", 2.0], { at: [0.55, 0.12, 0.0], keepFace: true, impactPop: [{ word: "adds" }], weightSlump: [{ word: "adds", to: 0.5 }] })],
      props: [wb("kidB", "W0>W10", [{ t: -1 }, { word: "adds" }], 0.4, 1.0), ov("angerVein", "kidA", 1, 0.0, [{ word: "mean" }])], shake: [{ word: "adds" }] as never },
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", until: { word: "lift" }, cuts: [[null, bm("porch", "mom", 15, 2.7, 32, { creep: 0.05 })], ["kindest", bm("porch", "mom", -20, 2.6, 34, { creep: 0.05 })]],
      actors: [ac("porch", "mom", ["pained", "sad", 1.2], { gesture: "hang", slump: 0.5, keepFace: true, snaps: [{ word: "kindest", expr: "sad", hold: 0.9 }] })], props: [wb("mom", "W280", SHOW, 0.4, 1.0)] },
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, A([-1.55, 1.28, 0.45], [-1.31, 1.2, -0.55], 85, { creep: 0.03 })], ["mug?", A([-0.1, 1.15, 1.9], [-0.75, 1.1, -0.3], 40, { creep: 0.05 })]],
      actors: [ac("porch", "mom", ["pained", "determined", 1.2], { gesture: "grab", keepFace: true })], shake: [{ word: "lift" }] as never }],
  /* 2 the rule: a second yell, +10 more, the badge keeps count */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([1.9, 1.5, 3.7], [-0.1, 1.1, 0.1], 26, { creep: 0.06 })], ["Ten", A([-1.5, 1.3, 3.1], [0.2, 1.2, 0.1], 30, { creep: 0.05 })], ["badge", A([1.2, 1.85, 3.0], [0.55, 1.85, 0.0], 36, { creep: 0.03 })]],
      actors: [ac("bus", "kidA", ["angry"], { at: [-0.85, 0.12, 0.2], gesture: "talk", keepFace: true }), ac("bus", "kidB", ["pained", "sad", 2.0], { at: [0.55, 0.12, 0.0], keepFace: true, impactPop: [{ word: "word," }], weightSlump: [{ word: "word,", to: 0.85 }] })],
      props: [wb("kidB", "W10>W20", [{ t: -1 }, { word: "word," }], 0.4, 1.0), ov("angerVein", "kidA", 1, 0.0, [{ word: "Mean" }])] }],
  /* 3 bus stop: the line roasts Tom (his badge ticks up: 10, 20, 30) */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([1.9, 1.5, 3.4], [-0.35, 1.1, 0.2], 26, { creep: 0.08 })], ["Three", bm("bus", "tom", 20, 2.6, 33, { creep: 0.05 })], ["laughs.", bm("bus", "tom", 5, 2.5, 35, { creep: 0.04 })]],
      actors: [ac("bus", "tom", ["smile", "embarrassed", 1.6], { keepFace: true, snaps: [{ word: "Three", expr: "embarrassed", hold: 0.8 }] }), ac("bus", "kidA", ["laugh"], { at: [-0.95, 0.12, 0.15] }), ac("bus", "kidB", ["laugh"], { at: [-0.8, 0.12, 0.8] }), ac("bus", "kidC", ["laugh"], { at: [-1.25, 0.12, -0.4] })],
      props: [wb("tom", "W0>W10>W20>W30", [{ word: "roasting" }, { word: "jokes." }, { word: "Three", n: 2 }, { word: "laughs." }], 0.4, 1.0)] }],
  /* 4 Tom: it's just hair */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, bm("bus", "tom", 10, 2.5, 34, { creep: 0.05 })], ["just", bm("bus", "tom", -15, 2.6, 36, { creep: 0.04 })]],
      actors: [ac("bus", "tom", ["shock", "pained", 0.8], { keepFace: true, snaps: [{ word: "Okay,", expr: "shock", hold: 0.6 }] })], props: [wb("tom", "W30", SHOW, 0.4, 1.0)] }],
  /* 5 Plus thirty: Tom sinks into the puddle */ [
    { sc: "bus", amb: "elb_court_rain", light: "interior", until: { word: "sank" }, cuts: [[null, bm("bus", "tom", 5, 2.6, 34, { creep: 0.04 })], ["thirty", bm("bus", "tom", -25, 2.7, 36, { creep: 0.04 })]],
      actors: [ac("bus", "tom", ["pained", "sad", 0.6], { keepFace: true, slump: 0.4 })], props: [wb("tom", "W30", SHOW, 0.4, 1.0)], shake: [{ word: "Plus" }] as never },
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([-0.3, 0.3, 1.5], [0.15, 0.5, 0.0], 30, { creep: 0.05 })], ["puddle.", A([0.7, 1.4, 1.2], [0.15, 0.12, 0.0], 55, { creep: 0.04 })]],
      actors: [ac("bus", "tom", ["sad"], { keepFace: true, slump: 0.9 })] }],
  /* 6 Mrs. Lee, the baker: the bakery is the only warm, sunlit room before the end */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([1.4, 1.55, 2.3], [0.1, 1.1, -0.9], 22, { creep: 0.08 })], ["Mrs.", A([0.1, 1.4, 1.0], [0.55, 1.35, -1.75], 42, { creep: 0.06 })], ["baker", A([1.1, 1.3, 1.4], [0.5, 1.2, -1.0], 32, { creep: 0.06 })]],
      actors: [ac("bake", "lee", ["smile"], { gesture: "present", keepFace: true, snaps: [{ word: "Mrs.", expr: "smile", hold: 1.0 }] }), ac("bake", "leo", ["smile"], { keepFace: true })] }],
  /* 7 the secret: a kind word takes ten pounds off (the brass scale, an extreme close-up) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.15, 1.4, 0.9], [0.55, 1.4, -1.75], 42, { creep: 0.05 })], ["off,", A([0.4, 1.35, 0.9], [0.55, 1.35, -1.75], 55, { creep: 0.05 })], ["Watch", A([0.98, 1.38, 0.2], [0.78, 1.32, -0.8], 85, { creep: 0.04 })]],
      actors: [ac("bake", "lee", ["smile", "determined", 1.5], { gesture: "present", keepFace: true, snaps: [{ word: "Watch", expr: "determined", hold: 0.9 }] })] }],
  /* 8 only if they believe you */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.3, 1.4, 0.9], [0.55, 1.4, -1.75], 48, { creep: 0.05 })], ["Nobody", view("bake", "leo", 25, 2.0, 50, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "lee", ["stern", "smile", 2.0], { gesture: "hips", keepFace: true, snaps: [{ word: "Nobody", expr: "stern", hold: 0.8 }] }), ac("bake", "leo", ["thinking"], { keepFace: true })] }],
  /* 9 Tom drips in, still heavy */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", until: { word: "So" }, cuts: [[null, bm("bake", "tom", -45, 2.35, 27, { creep: 0.08 })], ["heavy,", bm("bake", "tom", -45, 2.4, 34, { creep: 0.05 })]],
      actors: [ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 }), ac("bake", "leo", ["suspicious", "determined", 1.5], { keepFace: true }), ac("bake", "lee", ["neutral"], { keepFace: true })], props: [wb("tom", "W30", SHOW, 0.4, 1.0), ov("dripping", "tom", 1, 0.0, SHOW)] },
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, view("bake", "leo", -25, 2.0, 55, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["determined"], { keepFace: true })] }],
  /* 10 the sarcastic compliment (record-scratch) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", until: { word: "haircut," }, cuts: [[null, A([0.0, 1.6, 2.4], [0.0, 1.5, 0.4], 26, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["smile", "suspicious", 0.6], { keepFace: true, snaps: [{ word: "Nice", expr: "wink", hold: 0.9 }] }), ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 })] },
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, bm("bake", "tom", -50, 2.4, 34, { creep: 0.03 })], ["bro.", bm("bake", "tom", -55, 2.3, 32, { creep: 0.02 }), true]],
      actors: [ac("bake", "leo", ["suspicious"], { keepFace: true }), ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 })], props: [wb("tom", "W30", SHOW, 0.4, 1.0)], shake: [{ word: "bro." }] as never }],
  /* 11 the scale does not move; Leo writes it in the notebook (the notebook is planted: Chekhov's gun 3) */ [
    { sc: "bake", amb: "elb_cafe", light: "interior", until: { word: "I" }, cuts: [[null, A([0.78, 1.5, 1.55], [0.78, 1.35, -0.8], 35, { creep: 0.02 })], ["Fake", view("bake", "leo", 20, 1.9, 55, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["suspicious", "sad", 1.5], { keepFace: true }), ac("bake", "tom", ["sad"], { keepFace: true, slump: 0.6 })] },
    { sc: "bake", amb: "elb_cafe", light: "interior", cuts: [[null, A([0.9, 1.3, 2.1], [-0.4, 1.1, 0.2], 34, { creep: 0.03 })], ["everything", view("bake", "lee", 10, 2.4, 40, undefined, { creep: 0.05 })]],
      actors: [ac("bake", "leo", ["thinking", "determined", 1.2], { gesture: "hold", hold: "notebook", keepFace: true }), ac("bake", "lee", ["smile"], { keepFace: true })] }],
  /* 12 porch again, overcast morning: Leo runs late and Mom stands slowly at the door */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", until: { word: "I", n: 2 }, cuts: [[null, A([1.3, 1.5, 3.45], [0.4, 1.4, -0.3], 28, { creep: 0.08 })], ["Mom", bm("porch", "momDoor", 15, 2.8, 34, { creep: 0.05 })]],
      actors: [ac("porch", "leo", ["determined"], { at: [0.3, 0.0, 2.6], walk: { to: [-0.3, 0.23, 0.5], t0: 0.0, t1: 1.8, mode: "run", view: "back" } }), ac("porch", "momDoor", ["tired"], { keepFace: true })], props: [wb("momDoor", "W280", SHOW, 0.4, 1.0)] },
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, view("porch", "leo", -20, 1.8, 55, undefined, { creep: 0.05, at: [-0.3, 0.23, 0.5] })]],
      actors: [ac("porch", "leo", ["angry"], { at: [-0.3, 0.23, 0.5], keepFace: true, snaps: [{ word: "snapped.", expr: "angry", hold: 1.0 }] }), ac("porch", "momDoor", ["tired"], { keepFace: true })] }],
  /* 13 Leo: "Why are you always so slow?" (280 -> 290; Mom slumps a little) */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, A([0.9, 1.7, 3.45], [0.2, 1.5, -0.3], 24, { creep: 0.05 })], ["slow?", bm("porch", "momDoor", 5, 2.7, 34, { creep: 0.04 })]],
      actors: [ac("porch", "leo", ["angry"], { at: [-0.3, 0.23, 0.5], keepFace: true, snaps: [{ word: "slow?", expr: "angry", hold: 1.0 }] }), ac("porch", "momDoor", ["tired", "sad", 1.4], { keepFace: true, impactPop: [{ word: "slow?" }], weightSlump: [{ t: 0, to: 0.7 }, { word: "slow?", to: 0.9 }] })],
      props: [wb("momDoor", "W280>W290", [{ t: -1 }, { word: "slow?" }], 0.4, 1.0), ov("angerVein", "leo", -1, 0.0, [{ word: "slow?" }])], shake: [{ word: "slow?" }] as never }],
  /* 14 Mom: "I'm sorry, honey... I'm trying my best." */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, bm("porch", "momDoor", -15, 2.6, 34, { creep: 0.04 })], ["trying", bm("porch", "momDoor", 15, 2.7, 34, { creep: 0.04 })]],
      actors: [ac("porch", "momDoor", ["sad", "pained", 1.6], { keepFace: true, snaps: [{ word: "sorry,", expr: "sad", hold: 0.9 }] }), ac("porch", "leo", ["angry"], { at: [-0.3, 0.23, 0.5], keepFace: true })], props: [wb("momDoor", "W290", SHOW, 0.4, 1.0)] }],
  /* 15 Leo: "Just shut up, Mom." (290 -> 300, a low heavy thud) and he walks away */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, A([0.9, 1.7, 3.45], [0.2, 1.5, -0.3], 24, { creep: 0.04 })], ["Mom.", bm("porch", "momDoor", 10, 2.7, 34, { creep: 0.03 }), true]],
      actors: [ac("porch", "leo", ["angry"], { at: [-0.3, 0.23, 0.5], walk: { to: [-1.6, 0.23, 0.5], t0: 0.9, t1: 2.3, mode: "walk" }, keepFace: true }), ac("porch", "momDoor", ["sad", "pained", 1.2], { keepFace: true, impactPop: [{ word: "up," }], weightSlump: [{ t: 0, to: 0.9 }, { word: "up,", to: 1.1 }] })],
      props: [wb("momDoor", "W290>W300", [{ t: -1 }, { word: "up," }], 0.4, 1.0), ov("angerVein", "leo", -1, 0.0, [{ word: "Just" }])], shake: [{ word: "up," }] as never }],
  /* 16 300 lbs: twenty of it was mine */ [
    { sc: "porch", amb: "elb_dawn_garden", light: "interior", cuts: [[null, bm("porch", "momDoor", 10, 2.8, 34, { creep: 0.04 })], ["mine.", bm("porch", "momDoor", -20, 2.6, 34, { creep: 0.04 })]],
      actors: [ac("porch", "momDoor", ["sad"], { keepFace: true, slump: 0.3 })], props: [wb("momDoor", "W300", SHOW, 0.4, 1.0)] }],
  /* ---------------- ACT 2: silence drop, then Cry; no goofy SFX ---------------- */
  /* 17 that night: the porch at night, then the call center through the glass (Leo outside the pane with the dinner) */ [
    { sc: "porch", amb: "elb_house_night", light: "night", until: { word: "So" }, cuts: [[null, A([1.4, 1.6, 3.4], [0.2, 1.0, -0.5], 26, { creep: 0.1 })], ["didn't", A([1.5, 1.5, 2.8], [0.4, 1.0, 0.0], 28, { creep: 0.06 })]],
      actors: [ac("porch", "leo", ["sad", "worried", 1.5], { at: [0.4, 0.23, 0.6], keepFace: true, hold: "burger" })] },
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([-1.0, 1.4, 2.6], [-0.15, 1.15, -1.0], 28, { creep: 0.08 })], ["dinner", A([-0.9, 1.3, 2.5], [-0.15, 1.2, -1.05], 36, { creep: 0.06 })]],
      actors: [ac("call", "mom", ["tired"], { mode: "sit", keepFace: true, gesture: "talk" }), ac("call", "leo", ["sad"], { at: [1.3, 0, 2.2], keepFace: true, hold: "burger" })], props: [hs("mom")] }],
  /* 18 the call center: one headset, a stranger shouting (the first red sound-wave burst out of the earcup) */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, A([-0.9, 1.5, 2.5], [-0.15, 1.5, -1.05], 28, { creep: 0.06 })], ["headset,", bm("call", "mom", -20, 2.7, 34, { sit: true, creep: 0.05 })], ["shouting", bm("call", "mom", 15, 2.6, 34, { sit: true, creep: 0.05 })]],
      actors: [ac("call", "mom", ["tired", "pained", 1.5], { mode: "sit", keepFace: true, gesture: "talk", impactPop: [{ word: "shouting" }], weightSlump: [{ t: 0, to: 0.4 }, { word: "shouting", to: 0.5 }], snaps: [{ word: "shouting", expr: "pained", hold: 1.2 }] })], props: [wb("mom", "W300", SHOW, 0.4, 1.0), hs("mom"), waves("mom", [{ word: "shouting" }])] }],
  /* 19 every shout, ten more pounds: 310, 320, 330 (the waves burst, she flinches and slumps lower each time) */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, bm("call", "mom", 10, 2.6, 34, { sit: true, creep: 0.04 })], ["twenty...", bm("call", "mom", 0, 2.7, 34, { sit: true, creep: 0.03 })], ["thirty.", bm("call", "mom", -15, 2.5, 34, { sit: true, creep: 0.04 })]],
      actors: [ac("call", "mom", ["pained", "sad", 1.5], { mode: "sit", keepFace: true, gesture: "talk", impactPop: [{ word: "Three" }, { word: "Three", n: 2 }, { word: "Three", n: 3 }], weightSlump: [{ t: 0, to: 0.5 }, { word: "Three", to: 0.65 }, { word: "Three", n: 2, to: 0.85 }, { word: "Three", n: 3, to: 1.05 }] })],
      props: [wb("mom", "W300>W310>W320>W330", [{ t: -1 }, { word: "Three" }, { word: "Three", n: 2 }, { word: "Three", n: 3 }], 0.4, 1.0), hs("mom"), waves("mom", [{ word: "Three" }, { word: "Three", n: 2 }, { word: "Three", n: 3 }])] }],
  /* 20 Mom wipes her eye and says "Thank you for calling" into the mic: +10 anyway (330 -> 340) */ [
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, bm("call", "mom", 5, 2.5, 34, { sit: true, creep: 0.04 })], ["Thank", bm("call", "mom", -15, 2.7, 34, { sit: true, creep: 0.04 })]],
      actors: [ac("call", "mom", ["sad"], { mode: "sit", keepFace: true, keys: [{ t: 0, expr: "sad", gesture: "facepalm" }, { t: 1.4, d: 0.3, expr: "sad", gesture: "talk" }], impactPop: [{ word: "Thank" }], weightSlump: [{ t: 0, to: 1.05 }, { word: "Thank", to: 1.15 }] })],
      props: [wb("mom", "W330>W340", [{ t: -1 }, { word: "Thank" }], 0.4, 1.0), hs("mom")] }],
  /* 21 the red complaint slips (a clean flat-lay: no UI on the paper), then Mom thanks every caller */ [
    { sc: "call", amb: "amb_office", light: "interior", until: { word: "She" }, cuts: [[null, A([-0.9, 1.9, -1.69], [-0.9, 0.77, -1.7], 38, { creep: 0.02 })]],
      actors: [ac("call", "mom", ["tired"], { mode: "sit", keepFace: true })] },
    { sc: "call", amb: "amb_office", light: "interior", cuts: [[null, bm("call", "mom", 5, 2.6, 34, { sit: true, creep: 0.04 })], ["forty.", bm("call", "mom", -20, 2.7, 36, { sit: true, creep: 0.05 })]],
      actors: [ac("call", "mom", ["tired", "smile", 1.8], { mode: "sit", keepFace: true, gesture: "talk", slump: 0.4 })], props: [wb("mom", "W340", SHOW, 0.4, 1.0), hs("mom")] }],
  /* 22 back home, night: Mom on the steps (the badge never moves) */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, bm("porch", "momStep", 0, 3.0, 30, { sit: true, creep: 0.05 })], ["couldn't", bm("porch", "momStep", 15, 2.8, 34, { sit: true, creep: 0.04 })]],
      actors: [ac("porch", "momStep", ["tired", "sad", 1.5], { mode: "sit", keepFace: true, slump: 0.8 })], props: [wb("momStep", "W340", SHOW, 0.4, 1.0)] }],
  /* 23 "You're the best mom!" */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, bm("porch", "momStep", 25, 3.0, 32, { sit: true, creep: 0.05 })], ["mom!", bm("porch", "momStep", -15, 2.9, 34, { sit: true, creep: 0.04 })]],
      actors: [ac("porch", "leoStep", ["pained", "sad", 1.0], { keepFace: true, gesture: "spread" }), ac("porch", "momStep", ["tired"], { mode: "sit", keepFace: true, slump: 0.8 })], props: [wb("momStep", "W340", SHOW, 0.4, 1.0)] }],
  /* 24 nothing happened (the badge does not move) */ [
    { sc: "porch", amb: "elb_house_night", light: "night", cuts: [[null, bm("porch", "momStep", 0, 2.9, 32, { sit: true, creep: 0.03 })], ["She", bm("porch", "momStep", 10, 2.7, 34, { sit: true, creep: 0.04 })]],
      actors: [ac("porch", "momStep", ["sad"], { mode: "sit", keepFace: true, slump: 0.9 }), ac("porch", "leoStep", ["sad"], { keepFace: true })], props: [wb("momStep", "W340", SHOW, 0.4, 1.0)] }],
  /* ---------------- ACT 3: the balcony; cold dusk, then the golden-hour flip ---------------- */
  /* 25 the notebook (Chekhov's gun pays off): Leo opens it on the table */ [
    { sc: "balc", amb: "amb_city_night", light: "night", until: { word: "I", n: 2 }, cuts: [[null, bm("balc", "mom", 20, 2.8, 32, { sit: true, dy: 0.45, creep: 0.06 })]],
      actors: [ac("balc", "mom", ["sad"], { mode: "sit", keepFace: true, slump: 0.7 }), ac("balc", "leo", ["determined"], { keepFace: true })], props: [wb("mom", "W340", SHOW, 0.4, 1.0)] },
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, A([0.9, 1.85, -0.4], [0.9, 0.66, -0.52], 42, { creep: 0.02 })]],
      actors: [ac("balc", "mom", ["sad"], { mode: "sit", keepFace: true, slump: 0.7 }), ac("balc", "leo", ["determined"], { gesture: "read", hold: "notebook", keepFace: true })], props: [{ id: "answerSheet", variant: "notebook", at: [0.9, 0.64, -0.5], scale: 1.2, steps: [{ t: -1 }] } as PropS] }],
  /* 26 the proof: a flat-lay of the dated page, then two memory flashbacks (never a close-up of a talking mouth) */ [
    { sc: "balc", amb: "amb_city_night", light: "night", until: { word: "You" }, cuts: [[null, A([0.9, 1.85, -0.4], [0.9, 0.66, -0.52], 42, { creep: 0.02 })]],
      actors: [ac("balc", "leo", ["determined"], { gesture: "read", hold: "notebook", keepFace: true }), ac("balc", "mom", ["sad"], { mode: "sit", keepFace: true, slump: 0.6 })], props: [{ id: "answerSheet", variant: "notebook", at: [0.9, 0.64, -0.5], scale: 1.2, steps: [{ t: -1 }] } as PropS] },
    { sc: "porch", amb: "elb_house_night", light: "night", until: { word: "November" }, cuts: [[null, A([-0.3, 1.5, 1.9], [-1.15, 1.15, -0.3], 32, { creep: 0.04 })], ["seconds.", A([-1.0, 1.5, 1.0], [-1.31, 1.12, -0.55], 55, { creep: 0.03 })]],
      actors: [ac("porch", "mom", ["smile", "tired", 1.6], { at: [-0.7, 0.35, -0.15], gesture: "present", keepFace: true }), ac("porch", "leo", ["smile"], { at: [-1.6, 0.35, 0.15], keepFace: true })], props: [{ id: "burgerPlate", at: [-1.31, 1.13, -0.55], scale: 1.2, steps: SHOW } as PropS, veil()] },
    { sc: "balc", amb: "amb_city_night", light: "night", until: { word: "You", n: 2 }, cuts: [[null, A([0.9, 1.85, -0.4], [0.9, 0.66, -0.52], 42, { creep: 0.02 })]],
      actors: [ac("balc", "leo", ["determined"], { gesture: "read", hold: "notebook", keepFace: true }), ac("balc", "mom", ["sad"], { mode: "sit", keepFace: true, slump: 0.6 })], props: [{ id: "answerSheet", variant: "notebook", at: [0.9, 0.64, -0.5], scale: 1.2, steps: [{ t: -1 }] } as PropS] },
    { sc: "bus", amb: "elb_court_rain", light: "interior", cuts: [[null, A([2.0, 1.5, 2.8], [0.35, 1.1, 0.0], 30, { creep: 0.04 })], ["coat.", A([1.4, 1.4, 2.2], [0.35, 1.2, 0.05], 45, { creep: 0.03 })]],
      actors: [ac("bus", "mom", ["pained", "sad", 2.2], { at: [0.0, 0.12, 0.0], keepFace: true, keys: [{ t: 0, expr: "pained", gesture: "present", hold: "mumCoat" }, { t: 2.4, d: 0.3, expr: "sad", gesture: "hang", hold: null }] }), ac("bus", "leo", ["sad", "smile", 2.6], { at: [0.75, 0.12, 0.1], keepFace: true, keys: [{ t: 0, expr: "sad", gesture: "hang" }, { t: 2.4, d: 0.3, expr: "smile", gesture: "hang", hold: "mumCoat" }] })], props: [veil()] }],
  /* 27 the one-second false beat, then Mom: "You wrote that down?" */ [
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, bm("balc", "mom", 0, 2.8, 32, { sit: true, dy: 0.45, creep: 0.02 })], ["You...", bm("balc", "mom", 10, 2.6, 34, { sit: true, dy: 0.45, creep: 0.03 })]],
      actors: [ac("balc", "mom", ["sad", "relief", 1.2], { mode: "sit", keepFace: true, slump: 0.7, snaps: [{ word: "You...", expr: "relief", hold: 1.8 }] })], props: [wb("mom", "W340", SHOW, 0.4, 1.0)] }],
  /* 28 Leo's apology (soft and sincere): the two of them on the balcony, still cold dusk, the badge still at 340 */ [
    { sc: "balc", amb: "amb_city_night", light: "night", cuts: [[null, bm("balc", "mom", 8, 3.0, 30, { sit: true, dy: 0.45, creep: 0.04 })], ["best", bm("balc", "mom", -20, 2.8, 34, { sit: true, dy: 0.45, creep: 0.04 })]],
      actors: [ac("balc", "leo", ["sad", "pained", 2.0], { at: [-0.5, 0, 0.2], keepFace: true, snaps: [{ word: "sorry", expr: "sad", hold: 1.2 }] }), ac("balc", "mom", ["relief", "sad", 2.0], { mode: "sit", keepFace: true, slump: 0.7 })], props: [wb("mom", "W340", SHOW, 0.4, 1.0)] }],
  /* 29 thirty-four true things: the badge counts down, and the light flips to golden hour (a 0.5 s dissolve) */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", until: { word: "Ten" }, cuts: [[null, bm("balc", "mom", 20, 3.0, 30, { sit: true, dy: 0.45, creep: 0.08 })], ["true", bm("balc", "mom", 15, 2.7, 34, { sit: true, dy: 0.45, creep: 0.05 })]],
      actors: [ac("balc", "mom", ["relief", "smile", 1.5], { mode: "sit", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })], props: [wb("mom", "W340>W270>W200", [{ t: -1 }, { word: "true" }, { word: "things." }], 0.4, 1.0)], shot: { transition: "dissolve" } as never },
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, bm("balc", "mom", -10, 2.8, 32, { sit: true, dy: 0.45, creep: 0.03 })], ["each.", bm("balc", "mom", 15, 2.6, 34, { sit: true, dy: 0.45, creep: 0.05 })]],
      actors: [ac("balc", "mom", ["smile", "smile_closed", 1.5], { mode: "sit", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })], props: [wb("mom", "W130>W60>W0", [{ t: -1 }, { word: "Ten" }, { word: "each." }], 0.4, 1.0)] }],
  /* 30 Mom stands and lifts the chipped mug over her head (the Chekhov's gun lands; she could not stand up on the steps) */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", until: { word: "It's" }, cuts: [[null, bm("balc", "mom", 20, 2.5, 34, { at: [0.25, 0.0, -0.85], dy: 0.3, creep: 0.05 })]],
      actors: [ac("balc", "mom", ["relief", "smile", 0.8], { at: [0.25, 0.0, -0.85], gesture: "raiseHand", hold: "chippedMug", keepFace: true })], props: [wb("mom", "W0", SHOW, 0.4, 1.0)] },
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, bm("balc", "mom", 10, 2.7, 32, { at: [0.25, 0.0, -0.85], dy: 0.3, creep: 0.03 })], ["light.", bm("balc", "mom", -10, 2.4, 34, { at: [0.25, 0.0, -0.85], dy: 0.25, creep: 0.02 })]],
      actors: [ac("balc", "mom", ["smile", "smile_closed", 1.2], { at: [0.25, 0.0, -0.85], gesture: "raiseHand", hold: "chippedMug", keepFace: true, snaps: [{ word: "light.", expr: "smile", hold: 1.5 }] })] }],
  /* 31 the last line: the golden balcony */ [
    { sc: "balc", amb: "amb_city_day", light: "interior", cuts: [[null, A([0.9, 1.4, 2.6], [0.0, 0.9, -0.9], 26, { creep: 0.1 })], ["true", A([0.9, 0.5, 2.2], [0.25, 1.3, -0.85], 30, { creep: 0.06 })]],
      actors: [ac("balc", "mom", ["smile", "smile_closed", 2.0], { at: [0.25, 0.0, -0.85], gesture: "raiseHand", hold: "chippedMug", keepFace: true }), ac("balc", "leo", ["smile"], { keepFace: true })] }],
];

const SETLIGHT: Record<string, string> = { porch: "e4Porch", bus: "e4BusStop", bake: "e4Bakery", call: "e4CallCenter", balc: "e4Balcony" };
const beatsOf = (cuts: Cut[]) => cuts.length < 2 ? {} : { cams: cuts.map(([wd, cam, sw, gl], j) => (j === 0 ? { t: 0, ...cam, blockOk: true } : { word: wd!.split("#")[0], n: Number(wd!.split("#")[1] ?? 1), ...cam, ...(sw ? { swoop: 0.3 } : gl ? { glide: gl } : { cut: true }), blockOk: true })) } as { cams: NonNullable<Storyboard["shots"][number]["cams"]> };
const tokIdx = (text: string, word: string, n = 1) => { const toks = text.split(/\s+/).map(norm), key = norm(word); const ex = toks.map((t, i) => (t === key ? i : -1)).filter((i) => i >= 0); const pre = toks.map((t, i) => (t.startsWith(key) ? i : -1)).filter((i) => i >= 0); return (ex.length >= n ? ex : pre)[n - 1] ?? 0; };
// badge auto-fit: the largest scale at which the amber badge stays inside the safe frame for every camera cut of its shot (mirrors engine4/guards.ts); 0 = the badge cannot fit (reframe)
const KIDW = /^(leo|tom|kid)/i;
const fitBadge = (sg: Seg, q: PropS): number => {
  const who = (q.hover as { who: string; lift?: number }).who, lift = (q.hover as { lift?: number }).lift ?? 0.3;
  const a = sg.actors.find((x) => x.who === who); if (!a) return 0.5;
  const p = a.at as V, B: V = [p[0], p[1] + ((a as { mode?: string }).mode === "sit" ? 1.15 : KIDW.test(who) ? 1.3 : 1.8) + lift, p[2]];
  let best = 1.0;
  sg.cuts.forEach(([, cam]) => {
    const c = cam as unknown as { pos: V; look: V; fov: number };
    const nrm = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const f = nrm([c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]), cr = (x: V, y: V): V => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const r = nrm(cr(f, [0, 1, 0])), u = cr(r, f), tb = nrm([c.pos[0] - B[0], c.pos[1] - B[1], c.pos[2] - B[2]]), Bp: V = [B[0] + tb[0] * 0.35, B[1] + tb[1] * 0.35, B[2] + tb[2] * 0.35], d: V = [Bp[0] - c.pos[0], Bp[1] - c.pos[1], Bp[2] - c.pos[2]], dt = (x: V, y: V) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    const z = dt(d, f), tH = Math.tan((c.fov * Math.PI) / 360);
    if (z < 0.05) { best = 0; return; }
    const x = dt(d, r) / (z * tH * 0.5625), y = dt(d, u) / (z * tH), ha = 0.45 / (z * tH * 0.5625), hb = 0.094 / (z * tH);
    const s = Math.min((0.82 - Math.abs(x)) / ha, (0.86 - y) / hb, (y + 0.82) / hb);
    best = Math.min(best, s);
  });
  return Math.max(0, Math.round(best * 100) / 100);
};
const shotsOf = () => S.flatMap(([w0, text, snd, ex6], i) => {
  const segs = SEGS[i], toks = text.split(/\s+/).filter(Boolean), starts = segs.map((_, j) => (j === 0 ? 0 : tokIdx(text, segs[j - 1].until!.word, segs[j - 1].until!.n ?? 1)));
  return segs.map((sg, j) => {
    const from = starts[j], to = j + 1 < segs.length ? starts[j + 1] : toks.length, slice = toks.slice(from, to).join(" ");
    const mine = (snd ?? []).flatMap(([word, n, name, gain, delay]) => {
      const key = norm(word), nt = toks.map(norm), ex = nt.map((t, q) => (t === key ? q : -1)).filter((q) => q >= 0), pre = nt.map((t, q) => (t.startsWith(key) ? q : -1)).filter((q) => q >= 0), L = ex.length >= n ? ex : pre, k = L[n - 1] ?? 0;
      if (k < from || k >= to) return [];
      return [{ word, n: L.filter((q) => q >= from && q <= k).length, name, ...(gain ? { gain } : {}), ...(delay ? { delay } : {}) }];
    });
    const last = j === segs.length - 1, sl = slice.split(/\s+/).map(norm), pz = (ex6?.pauses ?? []).filter((q) => sl.includes(norm(q.after))), say = { text: slice, who: w0, ...(j === 0 && GAP[i + 1] ? { gap: GAP[i + 1] } : {}), ...(j === 0 && ex6?.context ? { context: ex6.context } : {}), ...(pz.length ? { pauses: pz } : {}) } as Line;
    return { set: SETLIGHT[sg.sc], light: sg.light ?? "interior", ambience: sg.amb, camera: sg.cuts[0][1], ...beatsOf(sg.cuts), say, hold: last ? 0.05 : 0,
      props: (sg.props ?? []).flatMap((q) => { if (q.id !== "freezeTimer" || !q.hover) return [q]; const fs = fitBadge(sg, q); if (fs < 0.35) throw new Error(`weight badge L${i + 1}.${j + 1} cannot fit the safe frame in every camera of its shot (best scale ${fs}): reframe or move the badge to its own medium shot`); return [{ ...q, scale: Math.min(fs, q.scale ?? 1) }]; }), actors: sg.actors, ...(mine.length ? { sfx: mine } : {}), ...(sg.shake ? { shake: sg.shake } : {}), ...(sg.shot ?? {}), note: `${w0}: ${slice}` } as Storyboard["shots"][number];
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
  crowdSfx: false, wordSfxMap: { lie: null, six: null, seven: null, hit: null, sorry: null },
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
      { fact: "Leo added twenty pounds to his mom with his own words", said: "Three hundred pounds. Twenty of it... was mine" },
      { fact: "Mom's second job adds ten pounds per shout", said: "Every shout, ten more pounds" },
      { fact: "a plain compliment fails because she no longer believes it", said: "Nothing happened. She didn't believe it anymore" },
      { fact: "the proof: 34 true things, ten pounds each", said: "Thirty-four true things" },
    ],
  },
  shots: shotsOf(),
};

// EPISODE 4: "The Reverse-Lie World" (productions/reverse-lie-1/script.md): Engine 4. Every lie you tell shrinks you by one foot, so how is the biggest liar in school seven feet tall?
// Dex stole a Reverse Charm that makes him GROW when he lies (5'0" -> 6'0" -> 7'0" -> 8'0"); Leo baits him into one undeniable truth in front of Principal Hale, the charm
// cracks and shatters, and Dex shrinks to six inches on the principal's desk. 5 rooms: school hallway, cafeteria, classroom, dusk behind the gym (the court at night), principal's office
// (+ a bird's-eye macro of the desk). Morning Mood is the score (-14 LUFS, scored + no-music dual export); 8 dB ducks under every shrink / grow pop, the charm and the shatter.
// Opens with a 0.45 s un-blur and a sharp pop; four glitch pivots: "Dex", "Behind", "marched", "shattered". Heights are tied to card size: scale = feet / 5.
import type { Storyboard, Line } from "../story/types";
import { fovMm, blurMm } from "../engine4/camera";
import { type PlayMove, type BallSeg, type When2, type SizeKey } from "../engine4/motion";

type V = [number, number, number];
type Who = "narrator" | "dex" | "leo" | "hale";
/** [speaker, text, the sounds on its words: [word, nth, sound, gain dB, delay s]] */
type Snd = [string, number, string, number?, number?][];
const S: [Who, string, Snd?][] = [
  /* 1 */ ["narrator", "In my world, every lie you tell shrinks you by one foot—so how is the biggest liar in school seven feet tall?", [["In", 1, "el_ui_pop", -2, 0], ["In", 1, "whoosh_short", -3, 0], ["seven", 1, "el_ui_pop", -8]]],
  /* 2 */ ["narrator", "Here's how it works. Tell one lie, and pop. You lose a foot. Instantly.", [["pop.", 1, "el_shrink_pop", 0, -0.05]]],
  /* 3 */ ["narrator", "Last Monday, my friend Sam told Mr. Park the oldest lie in school. “I did my homework.” Pop. Five foot six, down to four foot six.", [["Pop.", 1, "el_shrink_pop", 0, -0.05], ["homework.”", 1, "el_pen_scratch", -10, 0.5]]],
  /* 4 */ ["narrator", "At lunch, Mia swore she never touched the last slice of pizza. Pop. She slid right under the table.", [["Pop.", 1, "el_shrink_pop", 0, -0.05]]],
  /* 5 */ ["narrator", "That's the rule. Lie, and you shrink. Everybody tells the truth. Everybody except Dex.", [["Dex.", 1, "el_locker_slam", -4, 0], ["Dex.", 1, "el_glitch_cut", -2, -0.05]]],
  /* 6 */ ["narrator", "Dex lies all day. Yesterday, he told the whole hallway that I broke his locker.", [["locker.", 1, "el_locker_slam", -6]]],
  /* 7 */ ["dex", "Leo did it. I saw him.", []],
  /* 8 */ ["narrator", "He didn't even blink. And he didn't shrink. He grew. Five feet, up to six. Taller than everyone in the hallway.", [["grew.", 1, "el_grow_pop", 0, -0.05]]],
  /* 9 */ ["narrator", "Then he told Mrs. Lee he aced the math test he failed. Another foot. Seven feet. Taller than the lockers.", [["foot.", 1, "el_grow_pop", 0, -0.05]]],
  /* 10 */ ["narrator", "Everyone else shrinks when they lie. Dex grows. That's not luck. That's a trick.", [["trick.", 1, "viral_dun_dun_dun", -6]]],
  /* 11 */ ["narrator", "So after school, I followed him.", [["followed", 1, "whoosh_short", -8]]],
  /* 12 */ ["narrator", "Behind the gym, in the dusk, Dex pulled something glowing out of his jacket. A purple charm. He whispered to it.", [["Behind", 1, "el_glitch_cut", -2, -0.05], ["glowing", 1, "el_charm_hum", -4, 0], ["whispered", 1, "el_ui_pop", -12]]],
  /* 13 */ ["dex", "Reverse Charm. Mine, mine, mine.", []],
  /* 14 */ ["narrator", "A stolen Reverse Charm. It flips the rule, so every lie makes him bigger instead of smaller.", [["flips", 1, "el_glyph_flip", -2, 0]]],
  /* 15 */ ["narrator", "And if lies feed it, one true word should break it. Every lie he'd ever told would reverse at once.", [["break", 1, "el_charm_crack", -4, 0], ["reverse", 1, "whoosh_short", -6]]],
  /* 16 */ ["narrator", "I just needed Dex to tell the truth. The one thing he never does.", [["truth.", 1, "viral_ding", -10]]],
  /* 17 */ ["narrator", "The next morning, the school trophy vanished. Dex marched straight into the principal's office.", [["marched", 1, "el_glitch_cut", -2, -0.05], ["office.", 1, "el_door_bang", -2, -0.5]]],
  /* 18 */ ["dex", "Principal Hale, it was Leo. I saw him take it.", [["Hale,", 1, "el_desk_slam", -6, 0]]],
  /* 19 */ ["narrator", "Eight feet. His head hit the ceiling lamp.", [["Eight", 1, "el_grow_pop", 0, -0.05], ["lamp.", 1, "el_lamp_bump", -2, -0.3]]],
  /* 20 */ ["hale", "Leo, is this true?", []],
  /* 21 */ ["narrator", "I stayed calm. I looked up, way up, and smiled.", []],
  /* 22 */ ["leo", "Please. Dex isn't even smart enough to pull that off.", []],
  /* 23 */ ["narrator", "Dex's face went red. He clenched his fists.", [["went", 1, "el_steam_hiss", -6], ["clenched", 1, "el_knuckle_crack", -6]]],
  /* 24 */ ["dex", "Fine! Yeah, I stole it! What are you gonna do about it?!", [["Fine!", 1, "el_desk_slam", -2, 0]]],
  /* 25 */ ["narrator", "The truth. Out loud. And the Reverse Charm dropped out of his pocket, glowing, and cracked.", [["dropped", 1, "whoosh_short", -6], ["cracked.", 1, "el_charm_crack", -2, -0.1]]],
  /* 26 */ ["narrator", "Then it shattered.", [["shattered.", 1, "el_glitch_cut", -2, -0.05], ["shattered.", 1, "el_charm_shatter", 0, -0.05], ["shattered.", 1, "el_bass_drop", -4, -0.05]]],
  /* 27 */ ["narrator", "Every lie Dex had ever told reversed at once. Eight feet. Five feet. Two feet. Six inches.", [["Eight", 1, "el_shrink_pop", -2, -0.05], ["Five", 1, "el_shrink_pop", -2, -0.05], ["Two", 1, "el_shrink_pop", -2, -0.05], ["inches.", 1, "el_tiny_squeak", -6, 0.0]]],
  /* 28 */ ["narrator", "Dex stood on the principal's desk, next to a pencil taller than he was.", [["pencil", 1, "el_pencil_creak", -8]]],
  /* 29 */ ["dex", "Uh. Guys?", [["Guys?", 1, "el_tiny_squeak", -4, 0.1]]],
  /* 30 */ ["narrator", "Principal Hale picked up his coffee mug and looked down.", [["coffee", 1, "el_coffee_sip", -8, 0.4]]],
  /* 31 */ ["hale", "Detention, Dex. For a month.", [["Detention,", 1, "el_pen_scratch", -8, -0.4]]],
  /* 32 */ ["narrator", "The next day, someone asked if I was proud. “Not even a little,” I said. Pop.", [["Pop.", 1, "el_shrink_pop", 0, -0.05]]],
];

// ---- where everyone stands, per scene: [x, floor y, z]
const POS: Record<string, Record<string, V>> = {
  hall: { leo: [0.5, 0, 0.5], dex: [-0.45, 0, -1.3], sam: [-1.5, 0, -3.0], tia: [1.5, 0, -3.4], kidC: [-1.4, 0, -4.8], kidE: [1.45, 0, -1.9], kidF: [-1.5, 0, -0.1], park: [1.35, 0, -5.6], kidD: [0.7, 0, -6.4], kidB: [0.2, 0, -3.4] },
  cafe: { mia: [0.5, 0.45, -2.1], leo: [-1.0, 0, -0.1], dex: [1.2, 0, 0.5], kidA: [-1.2, 0.45, -2.1], kidB: [-0.3, 0.45, -3.2], kidC: [1.4, 0.45, -3.2], kidD: [-1.2, 0.45, -4.5] },
  class: { park: [-0.9, 0, -2.3], sam: [0.1, 0, -1.55], dex: [0.3, 0, -1.75], lee: [-1.0, 0, -2.5], leo: [1.4, 0, -1.6] },
  dusk: { leo: [-3.5, 0, -5.5], dex: [-1.6, 0, -2.6] },
  office: { hale: [0, 0.5, -2.15], dex: [0.45, 0, -0.1], leo: [-0.9, 0, 0.9], dexT: [0.0, 0.84, -1.2] },
};
const CROWN: Record<string, number> = { leo: 1.31, dex: 1.28, sam: 1.3, tia: 1.3, mia: 1.3, kidA: 1.3, kidB: 1.3, kidC: 1.3, kidD: 1.3, kidE: 1.3, kidF: 1.3, park: 1.6, lee: 1.35, hale: 0.85, dexT: 1.28 };
type C = Storyboard["shots"][number]["camera"];
type K = NonNullable<Storyboard["shots"][number]["actors"][number]["keys"]>;
const rad = Math.PI / 180;
const A = (pos: V, look: V, mm: number, o: { creep?: number; roll?: number } = {}): C => ({ move: "at" as const, pos, look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o }) as never;
type Opt = { creep?: number; roll?: number; at?: V; sz?: number };
/** a framing of one actor from `deg` degrees off straight-on, `d` m away, on a `mm` lens: the eyes in the upper-middle of the frame; `sz` = the actor's body scale */
const view = (sc: string, who: string, deg: number, d: number, mm: number, y: number | undefined, o: Opt = {}): C => {
  const p = o.at ?? POS[sc][who], sz = o.sz ?? 1, H = (d * 24) / mm, centre = p[1] + CROWN[who] * sz - (0.12 + 0.1 * H) * sz;
  return A([p[0] + Math.sin(deg * rad) * d, y ?? centre, p[2] + Math.cos(deg * rad) * d], [p[0], centre, p[2]], mm, o);
};
const cu = (sc: string, who: string, deg = 0, d = 3.0, mm = 50, o: Opt = {}) => view(sc, who, deg, d, Math.round(mm * 0.8), undefined, o);   // a face close-up (the lens is a notch wider so the badge and the shoulders stay in)
const lo = (sc: string, who: string, deg = 0, d = 2.6, mm = 35, o: Opt = {}) => view(sc, who, deg, d, mm, (o.at?.[1] ?? POS[sc][who]?.[1] ?? 0) + 0.3, o);   // a low-angle hero shot, looking UP
const hi = (sc: string, who: string, deg = 0, d = 2.8, mm = 35, o: Opt = {}) => view(sc, who, deg, d, mm, (o.at?.[1] ?? POS[sc][who]?.[1] ?? 0) + CROWN[who] * (o.sz ?? 1) + 0.8, o);   // a high-angle shot, looking DOWN
type Cut = [string | null, C, boolean?, number?];   // [the word it lands on ("Level#2" = the second), the camera, a snap-zoom swoop?]
type Face = [string, string?, number?];
type Ex = { keepFace?: boolean; sideMode?: "plank" | "hang" | "kneel"; flip?: boolean; at?: V; play?: PlayMove[]; size?: SizeKey[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: "camera" as const, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.size ? { size: ex.size } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.sideMode ? { sideMode: ex.sideMode } : {}), ...(ex.flip ? { facing: -1 as never } : {}) };
};
type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
type Seg = { sc: string; amb: Amb; light?: Light; until?: { word: string; n?: number }; cuts: Cut[]; actors: ReturnType<typeof ac>[]; props?: PropS[]; shake?: (number | { word: string; n?: number })[]; shot?: Partial<Storyboard["shots"][number]> };
type Amb = "elb_school_hall" | "elb_cafe" | "elb_classroom" | "elb_court_rain" | "elb_principal";
type Light = "day" | "night" | "interior";
const w = (word: string, dt = 0, n = 1): When2 => ({ word, n, dt });
/** body scale from a height in feet: 5'0" = 1 */
const ft = (f: number, inch = 0) => (f + inch / 12) / 5;
/** a size key on a word: grow / shrink to `to` over `dur` s */
const sk = (word: string, to: number, o: { n?: number; dt?: number; dur?: number } = {}): SizeKey => ({ word, n: o.n ?? 1, dt: o.dt ?? -0.05, to, dur: o.dur ?? 0.4 });
const s0 = (to: number): SizeKey[] => [{ t: 0, to, dur: 0 }];
const SHOW = [{ t: -1 }];
/** a height badge over an actor's head: variant "5'6\">4'6\"" (steps = when each value appears) */
const ht = (who: string, variant: string, steps: ({ t: number } | { word: string; n?: number })[], lift = 0.2, scale = 1) => ({ id: "heightBadge", variant, at: [0, 0, 0] as V, scale, hover: { who, side: 1 as const, lift }, steps }) as PropS;
/** the comic POP cloud over a body on a word */
const puff = (who: string, dir: "up" | "down", word: string, o: { n?: number; lift?: number; scale?: number; dt?: number } = {}) => ({ id: "popPuff", variant: dir, at: [0, 0, 0] as V, scale: o.scale ?? 0.9, hover: { who, side: 1 as const, lift: o.lift ?? -0.55 }, steps: [{ word, n: o.n ?? 1, ...(o.dt ? { dt: o.dt } : {}) }] }) as PropS;

// ================================ the shot list: one entry per spoken line; a line that changes place is split on a word ================================
const SEGS: Seg[][] = [
  /* 1 THE HOOK (blur-in + pop): Dex is seven feet tall among tiny kids; the contradiction in the first two seconds */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([0.1, 0.4, 3.4], [-0.4, 1.7, -0.5], 22, { creep: 0.1 })], ["shrinks", cu("hall", "leo", 8, 3.8, 40, { creep: 0.1, at: [0.6, 0, 0.3], sz: ft(5, 4) })], ["how", A([0.2, 2.6, 4.0], [0.0, 0.3, -2.0], 24, { creep: 0.08 })], ["seven", A([-0.4, 1.3, 2.4], [-0.45, 1.9, -0.5], 50, { creep: 0.1 })]],
    actors: [ac("hall", "dex", ["grin"], { at: [-0.45, 0, -0.5], gesture: "crossArms", size: s0(ft(7)) }), ac("hall", "leo", ["shock"], { size: s0(ft(5, 4)), at: [0.6, 0, 0.3] }), ac("hall", "kidE", ["scared"], { at: [1.4, 0, 0.7], size: s0(ft(4, 2)) }), ac("hall", "kidF", ["scared"], { at: [-1.5, 0, 0.9], size: s0(ft(4, 8)) }), ac("hall", "sam", ["scared"], { at: [0.9, 0, 1.7], size: s0(ft(4, 6)) }), ac("hall", "tia", ["scared"], { at: [1.5, 0, -2.0], size: s0(ft(4, 10)) })],
    props: [ht("dex", "7'0\"", [{ t: 0.2 }], 0.25), ht("leo", "5'4\"", [{ t: 0.35 }]), ht("kidE", "4'2\"", [{ t: 0.45 }]), ht("kidF", "4'8\"", [{ t: 0.55 }]), ht("sam", "4'6\"", [{ t: 0.65 }])] }],
  /* 2 the rule demonstrated on a random student (Tia 5'2" -> 4'2"): pop, you lose a foot */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([0.9, 1.4, 3.6], [0.4, 1.2, -1.6], 30, { creep: 0.1 })], ["lie,", cu("hall", "tia", 6, 3.0, 50, { creep: 0.1, at: [0.4, 0, -1.6], sz: ft(5, 2) })], ["pop.", A([0.4, 0.4, 2.8], [0.4, 1.0, -1.6], 26, { creep: 0.06 }), true], ["foot.", A([1.0, 1.0, 1.7], [0.4, 1.25, -1.6], 45, { creep: 0.08 })]],
    actors: [ac("hall", "tia", ["nervous", "shock", 1.5], { at: [0.4, 0, -1.6], gesture: "hang", size: [...s0(ft(5, 2)), sk("pop.", ft(4, 2), { dt: -0.05 })] }), ac("hall", "kidB", ["neutral"], { at: [-1.2, 0, -3.0] })],
    props: [ht("tia", "5'2\">4'2\"", [{ t: 0.1 }, { word: "pop." }]), puff("tia", "down", "pop.")] }],
  /* 3 Sam's homework lie in the CLASSROOM (Mr. Park holds out a palm, Sam hides a blank notebook behind his back) */ [
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "I" }, cuts: [[null, A([1.8, 1.4, 1.2], [-0.4, 1.2, -2.2], 28, { creep: 0.1 })], ["Park", A([-0.2, 1.3, 0.8], [-0.4, 1.35, -2.0], 38, { creep: 0.1 })]],
      actors: [ac("class", "park", ["stern"], { gesture: "offer", hold: "clipboard", at: [-1.0, 0, -2.4] }), ac("class", "sam", ["nervous"], { at: [0.0, 0, -1.55], size: s0(ft(5, 6)) })], props: [ht("sam", "5'6\"", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Pop." }, cuts: [[null, cu("class", "sam", -10, 2.8, 50, { creep: 0.15, at: [0.0, 0, -1.55], sz: ft(5, 6) })], ["homework.”", A([0.3, 1.3, 1.0], [0.1, 1.2, -1.6], 45, { creep: 0.08 })]],
      actors: [ac("class", "sam", ["nervous", "scared", 1.0], { at: [0.0, 0, -1.55], size: s0(ft(5, 6)), gesture: "hold", hold: "notebook" }), ac("class", "park", ["stern"], { gesture: "offer", at: [-1.0, 0, -2.4] })], props: [ht("sam", "5'6\"", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Five" }, cuts: [[null, A([0.7, 1.0, 0.9], [0.0, 1.1, -1.55], 30, { creep: 0.1 })]],
      actors: [ac("class", "sam", ["shock"], { at: [0.0, 0, -1.55], gesture: "coverMouth", size: [...s0(ft(5, 6)), sk("Pop.", ft(4, 6))] }), ac("class", "park", ["stern"], { at: [-1.0, 0, -2.4], gesture: "hips" })], props: [ht("sam", "5'6\">4'6\"", [{ t: 0.1 }, { word: "Pop." }]), puff("sam", "down", "Pop.")] },
    { sc: "class", amb: "elb_classroom", light: "interior", cuts: [[null, hi("class", "park", 20, 2.4, 35, { creep: 0.1, at: [-1.0, 0, -2.4] })], ["four", A([0.3, 1.0, 0.9], [0.0, 1.1, -1.6], 40, { creep: 0.08 })]],
      actors: [ac("class", "park", ["stern"], { at: [-1.0, 0, -2.4], gesture: "write", hold: "clipboard" }), ac("class", "sam", ["sad"], { at: [0.0, 0, -1.55], size: s0(ft(4, 6)), slump: 0.5 })], props: [ht("sam", "4'6\"", SHOW)] }],
  /* 4 Mia swears she never touched the pizza (cafeteria): pop, she slides under the table */ [
    { sc: "cafe", amb: "elb_cafe", light: "interior", until: { word: "Pop." }, cuts: [[null, A([2.2, 1.5, 1.6], [0.3, 0.9, -2.1], 30, { creep: 0.1 })], ["Mia", cu("cafe", "mia", 6, 2.8, 50, { creep: 0.12, sz: ft(4, 11) })], ["never", A([0.9, 1.3, 0.6], [0.5, 1.0, -2.1], 45, { creep: 0.06 })]],
      actors: [ac("cafe", "mia", ["nervous"], { mode: "sit", size: s0(ft(4, 11)), gesture: "hold", hold: "pizzaSlice" }), ac("cafe", "kidA", ["neutral"], { mode: "sit" })], props: [ht("mia", "4'11\"", SHOW, 0.3), { id: "pizzaTray", at: [0.5, 0.78, -1.3], scale: 1.1, steps: SHOW } as PropS] },
    { sc: "cafe", amb: "elb_cafe", light: "interior", cuts: [[null, lo("cafe", "mia", 0, 2.6, 28, { creep: 0.1, sz: ft(4, 11) }), true], ["slid", A([0.5, 0.78, 0.2], [0.5, 0.95, -2.1], 35, { creep: 0.06 })]],
      actors: [ac("cafe", "mia", ["shock"], { mode: "sit", size: [...s0(ft(4, 11)), sk("Pop.", ft(3, 11), { dur: 0.45 })], gesture: "coverMouth" }), ac("cafe", "kidA", ["shock"], { mode: "sit" })], props: [ht("mia", "4'11\">3'11\"", [{ t: 0.1 }, { word: "Pop." }], 0.3), puff("mia", "down", "Pop.", { lift: -0.4 }), { id: "pizzaTray", at: [0.5, 0.78, -1.3], scale: 1.1, steps: SHOW } as PropS] }],
  /* 5 everybody tells the truth... except Dex (glitch cut #1 on "Dex.") */ [
    { sc: "cafe", amb: "elb_cafe", light: "interior", until: { word: "Everybody" }, cuts: [[null, A([0.8, 2.7, 3.2], [0.0, 0.3, -2.4], 22, { creep: 0.08 })], ["Lie,", cu("cafe", "leo", 6, 3.4, 35, { creep: 0.12, at: [-1.0, 0, -0.1], sz: ft(5, 4) })]],
      actors: [ac("cafe", "leo", ["thinking"], { size: s0(ft(5, 4)) }), ac("cafe", "kidA", ["neutral"], { mode: "sit" }), ac("cafe", "kidB", ["neutral"], { mode: "sit" }), ac("cafe", "kidC", ["neutral"], { mode: "sit" }), ac("cafe", "kidD", ["neutral"], { mode: "sit" })], props: [ht("leo", "5'4\"", SHOW), ht("kidA", "4'9\"", SHOW, 0.3), ht("kidB", "5'0\"", SHOW, 0.3), ht("kidC", "4'7\"", SHOW, 0.3), ht("kidD", "5'1\"", SHOW, 0.3)] },
    { sc: "cafe", amb: "elb_cafe", light: "interior", cuts: [[null, cu("cafe", "leo", 8, 2.8, 50, { creep: 0.12, at: [-1.0, 0, -0.1], sz: ft(5, 4) })], ["Dex.", A([2.0, 0.8, 2.8], [1.0, 1.5, 0.2], 24, { creep: 0.2 }), true]],
      actors: [ac("cafe", "leo", ["suspicious"], { size: s0(ft(5, 4)) }), ac("cafe", "dex", ["grin"], { at: [1.2, 0, 0.1], size: s0(ft(7)) })], props: [ht("leo", "5'4\"", SHOW)] }],
  /* 6 the broken locker: Dex points at Leo beside the broken locker, the ring of kids */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([1.6, 1.3, 3.4], [-0.9, 1.25, -0.5], 24, { creep: 0.12 })], ["Yesterday,", A([1.7, 1.35, 3.2], [-0.5, 1.3, -0.3], 28, { creep: 0.1 })], ["broke", A([1.5, 1.45, 3.6], [-0.7, 1.2, -0.6], 24, { creep: 0.1 })]],
    actors: [ac("hall", "dex", ["angry"], { at: [-1.0, 0, -0.6], gesture: "point" }), ac("hall", "leo", ["scared"], { at: [0.3, 0, 0.3], size: s0(ft(5, 4)) }), ac("hall", "kidE", ["shock"], { at: [1.4, 0, -1.3] }), ac("hall", "kidF", ["shock"], { at: [-1.3, 0, -2.2] }), ac("hall", "sam", ["scared"], { at: [1.1, 0, -3.0], size: s0(ft(4, 6)) })],
    props: [{ id: "brokenLocker", at: [-2.15, 0, -1.4], yaw: 90, steps: SHOW } as PropS, ht("dex", "5'0\"", SHOW), ht("leo", "5'4\"", SHOW)] }],
  /* 7 Dex: Leo did it (a finger jabbed down at Leo) */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, lo("hall", "dex", 12, 2.6, 28, { creep: 0.1, at: [-0.5, 0, -0.9], sz: ft(5) })]],
    actors: [ac("hall", "dex", ["grin"], { at: [-0.5, 0, -0.9], gesture: "point", keys: [{ t: 0, expr: "grin", gesture: "point", tilt: 6 }, { t: 1.2, d: 0.3, expr: "smile", gesture: "point", tilt: -2 }] }), ac("hall", "leo", ["scared"], { at: [0.7, 0, 0.8], size: s0(ft(5, 4)) })], props: [ht("dex", "5'0\"", SHOW)] }],
  /* 8 he didn't blink; he GREW 5'0" -> 6'0" */ [
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "And" }, cuts: [[null, cu("hall", "dex", 0, 2.4, 85, { creep: 0.12, at: [-0.5, 0, -0.9], sz: ft(5) })], ["even", cu("hall", "dex", -6, 3.0, 50, { creep: 0.1, at: [-0.5, 0, -0.9], sz: ft(5) })]],
      actors: [ac("hall", "dex", ["grin"], { at: [-0.5, 0, -0.9], gesture: "crossArms" })], props: [ht("dex", "5'0\"", SHOW)] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "Five" }, cuts: [[null, A([0.6, 1.2, 2.8], [-0.5, 1.3, -0.9], 34, { creep: 0.1 })], ["grew.", lo("hall", "dex", 0, 2.4, 28, { creep: 0.1, at: [-0.5, 0, -0.9], sz: ft(6) }), true]],
      actors: [ac("hall", "dex", ["grin"], { at: [-0.5, 0, -0.9], gesture: "crossArms", size: [sk("grew.", ft(6), { dt: -0.05, dur: 0.45 })] }), ac("hall", "leo", ["shock"], { at: [0.7, 0, 0.8], size: s0(ft(5, 4)) })], props: [ht("dex", "5'0\">6'0\"", [{ t: 0.1 }, { word: "grew." }]), puff("dex", "up", "grew.", { lift: -0.6 })] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, lo("hall", "dex", 6, 3.2, 28, { creep: 0.12, at: [-0.5, 0, -0.9], sz: ft(6) })], ["Taller", A([2.0, 1.2, 4.0], [0.0, 1.4, -2.0], 22, { creep: 0.1 })]],
      actors: [ac("hall", "dex", ["grin"], { at: [-0.5, 0, -0.9], size: s0(ft(6)), gesture: "spread" }), ac("hall", "leo", ["shock"], { at: [0.7, 0, 0.8], size: s0(ft(5, 4)) }), ac("hall", "kidE", ["scared"], { at: [1.5, 0, -2.0] }), ac("hall", "kidF", ["scared"], { at: [-1.6, 0, -2.4] })], props: [ht("dex", "6'0\"", SHOW)] }],
  /* 9 the math test lie in the classroom (thumb over the red F), then the hallway: taller than the lockers */ [
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Another" }, cuts: [[null, A([1.6, 1.5, 2.4], [-0.1, 1.3, -2.0], 28, { creep: 0.1 })], ["Lee", cu("class", "lee", -10, 2.8, 50, { creep: 0.12, at: [-1.0, 0, -2.5] })], ["aced", A([0.3, 1.6, -0.3], [0.1, 1.5, -1.75], 85, { creep: 0.06 })]],
      actors: [ac("class", "dex", ["grin"], { at: [0.3, 0, -1.75], size: s0(ft(6)), gesture: "hold", hold: "mathTest" }), ac("class", "lee", ["suspicious"], { at: [-1.0, 0, -2.5], gesture: "hips" })], props: [ht("dex", "6'0\"", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Seven" }, cuts: [[null, A([1.0, 1.0, 0.8], [0.3, 1.5, -1.75], 26, { creep: 0.1 }), true], ["foot.", A([0.8, 1.7, -0.4], [0.3, 2.0, -1.75], 85, { creep: 0.06 })]],
      actors: [ac("class", "dex", ["grin"], { at: [0.3, 0, -1.75], size: [...s0(ft(6)), sk("Another", ft(7), { dt: 0.05 })], gesture: "hold", hold: "mathTest" }), ac("class", "lee", ["shock"], { at: [-1.0, 0, -2.5] })], props: [ht("dex", "6'0\">7'0\"", [{ t: 0.1 }, { word: "Another" }]), puff("dex", "up", "Another", { dt: 0.05, lift: -0.6 })] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, lo("hall", "dex", 0, 3.4, 24, { creep: 0.1, at: [-0.5, 0, -1.6], sz: ft(7) })], ["lockers.", A([1.5, 0.6, 3.0], [-0.5, 2.0, -1.6], 24, { creep: 0.1 })]],
      actors: [ac("hall", "dex", ["grin"], { at: [-0.5, 0, -1.6], size: s0(ft(7)), gesture: "hips" }), ac("hall", "kidE", ["shock"], { at: [1.2, 0, -0.6] }), ac("hall", "kidF", ["shock"], { at: [-1.5, 0, -0.3] })], props: [ht("dex", "7'0\"", SHOW)] }],
  /* 10 everyone else shrinks; Dex grows: a trick */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, cu("hall", "leo", -10, 3.0, 50, { creep: 0.12, at: [0.7, 0, 0.8], sz: ft(5, 4) })], ["Dex", A([2.0, 1.3, 3.2], [-0.2, 1.7, -1.6], 28, { creep: 0.1 })], ["trick.", cu("hall", "leo", 4, 2.2, 85, { creep: 0.15, at: [0.7, 0, 0.8], sz: ft(5, 4) })]],
    actors: [ac("hall", "leo", ["thinking", "suspicious", 3.6], { at: [0.7, 0, 0.8], size: s0(ft(5, 4)), gesture: "chin" }), ac("hall", "dex", ["grin"], { at: [-0.5, 0, -1.6], size: s0(ft(7)) }), ac("hall", "sam", ["sad"], { at: [-1.2, 0, -0.8], size: s0(ft(4, 6)) })],
    props: [ht("leo", "5'4\"", SHOW), ht("dex", "7'0\"", SHOW), ht("sam", "4'6\"", SHOW)] }],
  /* 11 so after school, I followed him (tiptoe behind Dex, hugging the lockers) */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([0.9, 1.2, 4.0], [-0.1, 1.3, -3.0], 26, { creep: 0.12 })]],
    actors: [ac("hall", "dex", ["grin"], { at: [-0.3, 0, -1.0], size: s0(ft(7)), walk: { to: [-0.3, 0, -6.5], t0: 0.0, t1: 2.2, view: "back" } }), ac("hall", "leo", ["nervous"], { at: [1.0, 0, 1.6], size: s0(ft(5, 4)), walk: { to: [1.2, 0, -3.8], t0: 0.2, t1: 2.2, view: "back" } })], props: [] }],
  /* 12 behind the gym at dusk: the charm glows (glitch cut #2 on "Behind") */ [
    { sc: "dusk", amb: "elb_court_rain", light: "night", until: { word: "Dex" }, cuts: [[null, A([-1.2, 1.0, -1.0], [-3.5, 0.8, -5.5], 28, { creep: 0.1 })], ["dusk,", cu("dusk", "leo", 12, 2.6, 50, { creep: 0.1, at: [-3.5, 0, -5.5], sz: ft(5, 4) })]],
      actors: [ac("dusk", "leo", ["nervous"], { at: [-3.5, 0, -5.5], size: s0(ft(5, 4)), slump: 0.7 }), ac("dusk", "dex", ["smile"], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })], props: [] },
    { sc: "dusk", amb: "elb_court_rain", light: "night", until: { word: "A" }, cuts: [[null, A([-3.0, 1.4, -0.6], [-1.6, 1.4, -2.6], 40, { creep: 0.08 })], ["glowing", A([-1.1, 1.35, -0.5], [-1.35, 1.25, -2.2], 70, { creep: 0.05 })]],
      actors: [ac("dusk", "dex", ["grin"], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
      props: [{ id: "reverseCharm", at: [-1.35, 1.25, -2.2], scale: 1.0, steps: [{ word: "glowing" }], ball: [{ kind: "rest", t: 0, at: [-1.35, 1.25, -2.2] } as BallSeg] } as unknown as PropS] },
    { sc: "dusk", amb: "elb_court_rain", light: "night", cuts: [[null, A([-0.2, 1.9, 0.6], [-1.6, 1.7, -2.6], 40, { creep: 0.14 })], ["whispered", A([-1.1, 1.35, -0.5], [-1.35, 1.25, -2.2], 70, { creep: 0.05 })]],
      actors: [ac("dusk", "dex", ["smile", "grin", 1.5], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
      props: [{ id: "reverseCharm", at: [-1.35, 1.25, -2.2], scale: 1.0, steps: [{ t: -1 }], ball: [{ kind: "rest", t: 0, at: [-1.35, 1.25, -2.2] } as BallSeg] } as unknown as PropS] }],
  /* 13 Dex: Reverse Charm. Mine, mine, mine. */ [{ sc: "dusk", amb: "elb_court_rain", light: "night",
    cuts: [[null, A([-0.2, 1.9, 0.6], [-1.6, 1.7, -2.6], 40, { creep: 0.14 })]],
    actors: [ac("dusk", "dex", ["grin", "smile", 1.4], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
    props: [{ id: "reverseCharm", at: [-1.35, 1.25, -2.2], scale: 1.0, steps: [{ t: -1 }], ball: [{ kind: "rest", t: 0, at: [-1.35, 1.25, -2.2] } as BallSeg] } as unknown as PropS] }],
  /* 14 a stolen Reverse Charm flips the rule: the arrow flips; Dex tall against the dusk */ [
    { sc: "dusk", amb: "elb_court_rain", light: "night", until: { word: "It" }, cuts: [[null, A([-1.1, 1.35, -0.5], [-1.35, 1.25, -2.2], 70, { creep: 0.05 })]],
      actors: [ac("dusk", "dex", ["grin"], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
      props: [{ id: "reverseCharm", at: [-1.35, 1.25, -2.2], scale: 1.0, steps: [{ t: -1 }], ball: [{ kind: "rest", t: 0, at: [-1.35, 1.25, -2.2] } as BallSeg] } as unknown as PropS] },
    { sc: "dusk", amb: "elb_court_rain", light: "night", cuts: [[null, A([-0.6, 2.4, -0.2], [-1.5, 2.7, -2.4], 50, { creep: 0.06 })], ["bigger", lo("dusk", "dex", 10, 3.4, 24, { creep: 0.1, at: [-1.6, 0, -2.6], sz: ft(7) })]],
      actors: [ac("dusk", "dex", ["grin"], { at: [-1.6, 0, -2.6], size: s0(ft(7)), gesture: "hips" })],
      props: [{ id: "arrowGlyph", variant: "down>up", at: [-1.5, 2.7, -2.4], scale: 1.4, steps: [{ word: "flips" }] } as PropS] }],
  /* 15 the plan: one true word breaks it (a clear glowing crack, the ghost badge rolling back down, the charm sparking) */ [
    { sc: "dusk", amb: "elb_court_rain", light: "night", until: { word: "Every" }, cuts: [[null, A([-3.0, 1.15, -4.2], [-3.5, 1.0, -5.5], 35, { creep: 0.1 })], ["lies", A([-1.2, 1.35, -0.4], [-1.35, 1.25, -2.2], 70, { creep: 0.05 })], ["break", A([-1.2, 1.3, -0.7], [-1.35, 1.25, -2.2], 85, { creep: 0.04 })]],
      actors: [ac("dusk", "leo", ["excited"], { at: [-3.5, 0, -5.5], size: s0(ft(5, 4)) }), ac("dusk", "dex", ["grin"], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
      props: [{ id: "reverseCharm", at: [-1.35, 1.25, -2.2], scale: 1.0, steps: [{ t: -1 }, { word: "break" }], ball: [{ kind: "rest", t: 0, at: [-1.35, 1.25, -2.2] } as BallSeg] } as unknown as PropS] },
    { sc: "dusk", amb: "elb_court_rain", light: "night", cuts: [[null, A([-3.0, 1.2, -2.6], [-3.5, 1.1, -5.5], 35, { creep: 0.1 })], ["reverse", cu("dusk", "leo", 12, 2.8, 50, { creep: 0.12, at: [-3.5, 0, -5.5], sz: ft(5, 4) })]],
      actors: [ac("dusk", "leo", ["determined"], { at: [-3.5, 0, -5.5], size: s0(ft(5, 4)), gesture: "fists" }), ac("dusk", "dex", ["grin"], { at: [-1.6, 0, -2.6], size: s0(ft(7)) })],
      props: [ht("dex", "7'0\">5'0\"", [{ t: 0.05 }, { word: "reverse" }]), puff("dex", "down", "reverse", { lift: -0.7 })] }],
  /* 16 I needed Dex to tell the truth: his towering shadow strides past the school, Leo's fist */ [
    { sc: "dusk", amb: "elb_court_rain", light: "night", until: { word: "The", n: 2 }, cuts: [[null, A([-4.0, 0.5, 0.5], [-1.0, 1.9, -2.8], 24, { creep: 0.1 })], ["Dex", A([2.0, 0.4, -1.0], [-1.6, 2.2, -2.6], 24, { creep: 0.1 })]],
      actors: [ac("dusk", "dex", ["grin"], { at: [-3.0, 0, -2.6], size: s0(ft(7)), walk: { to: [2.2, 0, -2.6], t0: 0.0, t1: 3.6, view: "front" } })], props: [] },
    { sc: "dusk", amb: "elb_court_rain", light: "night", cuts: [[null, cu("dusk", "leo", 10, 2.6, 50, { creep: 0.12, at: [-3.5, 0, -5.5], sz: ft(5, 4) })], ["never", A([-3.4, 1.3, -4.0], [-3.5, 1.2, -5.5], 70, { creep: 0.06 })]],
      actors: [ac("dusk", "leo", ["determined"], { at: [-3.5, 0, -5.5], size: s0(ft(5, 4)), gesture: "fists" })], props: [ht("leo", "5'4\"", SHOW)] }],
  /* 17 the next morning: the bare trophy shelf, Dex marches, bursts through the office door (glitch cut #3 on "marched") */ [
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "Dex" }, cuts: [[null, A([0.15, 1.9, 0.9], [0.15, 2.0, -2.6], 24, { creep: 0.08 })], ["vanished.", A([0.15, 2.0, -0.6], [0.15, 2.1, -2.7], 100, { creep: 0.04 })]],
      actors: [], props: [] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "straight" }, cuts: [[null, A([0.0, 1.3, 3.2], [0.0, 1.4, -3.0], 30, { creep: 0.1 })]],
      actors: [ac("hall", "dex", ["angry"], { at: [0.0, 0, -6.5], size: s0(ft(7)), walk: { to: [0.0, 0, 0.8], t0: 0.0, t1: 2.4, view: "front" } }), ac("hall", "kidE", ["scared"], { at: [1.4, 0, -3.5], play: [{ ...w("marched", 0.6), kind: "step", dir: 1, go: [0.7, 0] }] }), ac("hall", "kidF", ["scared"], { at: [-1.4, 0, -4.2], play: [{ ...w("marched", 0.6), kind: "step", dir: -1, go: [-0.7, 0] }] })], props: [ht("dex", "7'0\"", SHOW)] },
    { sc: "office", amb: "elb_principal", light: "interior", cuts: [[null, A([-0.9, 1.4, 1.8], [-2.4, 1.2, 1.4], 24, { creep: 0.1 })], ["principal's", A([1.0, 1.3, 2.5], [-0.4, 1.9, 0.2], 24, { creep: 0.1 })]],
      actors: [ac("office", "dex", ["angry"], { at: [-1.7, 0, 1.4], size: s0(ft(7)), walk: { to: [0.0, 0, 0.2], t0: 0.3, t1: 1.3, view: "front" } }), ac("office", "hale", ["stern"], { mode: "sit" })], props: [ht("dex", "7'0\"", SHOW)], shake: [{ word: "principal's" }] as never }],
  /* 18 Dex slams the desk and points at Leo */ [
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "it" }, cuts: [[null, lo("office", "dex", 14, 2.6, 28, { creep: 0.1, at: [0.0, 0, 0.2], sz: ft(7) })]],
      actors: [ac("office", "dex", ["angry"], { at: [0.0, 0, 0.2], size: s0(ft(7)), keepFace: true }), ac("office", "hale", ["stern"], { mode: "sit" }), ac("office", "leo", ["nervous"], { size: s0(ft(5, 4)) })], props: [ht("dex", "7'0\"", SHOW)] },
    { sc: "office", amb: "elb_principal", light: "interior", cuts: [[null, cu("office", "hale", -12, 2.6, 50, { creep: 0.12, sz: 1 })], ["saw", A([1.0, 1.6, 1.8], [0.0, 1.3, -1.0], 40, { creep: 0.1 })]],
      actors: [ac("office", "hale", ["stern", "suspicious", 1.6], { mode: "sit" }), ac("office", "dex", ["angry"], { at: [0.0, 0, 0.2], size: s0(ft(7)) }), ac("office", "leo", ["nervous"], { size: s0(ft(5, 4)) })], props: [] }],
  /* 19 eight feet; head hits the ceiling lamp */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, lo("office", "dex", 8, 3.2, 24, { creep: 0.12, at: [0.35, 0, 0.0], sz: ft(7) }), true], ["head", A([1.3, 1.8, 1.8], [0.35, 2.1, -0.4], 50, { creep: 0.05 })]],
    actors: [ac("office", "dex", ["grin", "pained", 2.0], { at: [0.35, 0, 0.0], size: [...s0(ft(7)), sk("Eight", ft(8), { dt: -0.05 })], gesture: "hips" }), ac("office", "hale", ["stern"], { mode: "sit" })],
    props: [ht("dex", "7'0\">8'0\"", [{ t: 0.1 }, { word: "Eight" }]), puff("dex", "up", "Eight", { lift: -0.8 }), { id: "ceilingLamp", variant: "1.4", at: [0.35, 0.4, -0.5], steps: SHOW } as PropS], shake: [{ word: "lamp." }] as never }],
  /* 20 Hale: Leo, is this true? */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, cu("office", "hale", -8, 2.6, 50, { creep: 0.12 })]],
    actors: [ac("office", "hale", ["stern", "suspicious", 1.0], { mode: "sit", gesture: "hold" }), ac("office", "dex", ["pained"], { at: [0.35, 0, 0.0], size: s0(ft(8)) }), ac("office", "leo", ["nervous"], { size: s0(ft(5, 4)) })],
    props: [] }],
  /* 21 I stayed calm, looked up, way up, and smiled */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, hi("office", "leo", 10, 2.2, 28, { creep: 0.1, sz: ft(5, 4) })], ["up,", A([-0.9, 0.5, 1.6], [0.35, 2.0, 0.0], 24, { creep: 0.1 })]],
    actors: [ac("office", "leo", ["smile"], { size: s0(ft(5, 4)), gesture: "hang" }), ac("office", "dex", ["grin"], { at: [0.35, 0, 0.0], size: s0(ft(8)) }), ac("office", "hale", ["stern"], { mode: "sit" })], props: [] }],
  /* 22 Leo: the bait */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, cu("office", "leo", -8, 2.4, 50, { creep: 0.12, sz: ft(5, 4) })], ["even", cu("office", "dex", 0, 3.4, 85, { creep: 0.1, at: [0.35, 0, 0.0], sz: ft(8) })], ["pull", A([1.2, 1.3, 2.2], [-0.3, 1.2, -0.4], 34, { creep: 0.08 })]],
    actors: [ac("office", "leo", ["smile", "grin", 1.8], { size: s0(ft(5, 4)), gesture: "shrug" }), ac("office", "dex", ["grin", "angry", 2.4], { at: [0.35, 0, 0.0], size: s0(ft(8)) }), ac("office", "hale", ["suspicious"], { mode: "sit" })], props: [] }],
  /* 23 Dex's face goes red, steam, fists */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, cu("office", "dex", 0, 3.2, 70, { creep: 0.12, at: [0.35, 0, 0.0], sz: ft(8) })], ["clenched", A([1.0, 1.3, 1.7], [0.35, 1.3, 0.0], 40, { creep: 0.06 })]],
    actors: [ac("office", "dex", ["angry"], { at: [0.35, 0, 0.0], size: s0(ft(8)), gesture: "fists", keys: [{ t: 0, expr: "grin" }, { t: 0.9, d: 0.3, expr: "angry", gesture: "fists", tilt: -4 }] }), ac("office", "leo", ["smile"], { size: s0(ft(5, 4)) })], props: [] }],
  /* 24 Dex blurts the truth: slams the trophy from his backpack onto the desk */ [
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "What" }, cuts: [[null, lo("office", "dex", 12, 2.8, 24, { creep: 0.12, at: [0.35, 0, 0.0], sz: ft(8) }), true], ["stole", A([1.5, 1.5, 2.8], [0.05, 1.1, -0.8], 26, { creep: 0.08 })]],
      actors: [ac("office", "dex", ["angry"], { at: [0.35, 0, 0.0], size: s0(ft(8)), gesture: "hold", hold: "trophy", keepFace: true }), ac("office", "hale", ["shock"], { mode: "sit" })], props: [ht("dex", "8'0\"", [{ t: 0.1 }]), { id: "schoolTrophy", at: [0.0, 0.82, -1.3], scale: 1.0, steps: [{ word: "stole" }] } as PropS], shake: [{ word: "Fine!" }, { word: "stole" }] as never },
    { sc: "office", amb: "elb_principal", light: "interior", cuts: [[null, A([0.9, 1.4, 0.9], [0.0, 0.95, -1.6], 34, { creep: 0.1 })], ["about", cu("office", "dex", 0, 3.4, 70, { creep: 0.12, at: [0.35, 0, 0.0], sz: ft(8) })]],
      actors: [ac("office", "hale", ["shock", "stern", 1.0], { mode: "sit" }), ac("office", "dex", ["angry"], { at: [0.35, 0, 0.0], size: s0(ft(8)), gesture: "fists", keepFace: true })], props: [ht("dex", "8'0\"", SHOW), { id: "schoolTrophy", at: [0.0, 0.82, -1.3], scale: 1.0, steps: SHOW } as PropS] }],
  /* 25 the charm falls from his pocket, hits the carpet and cracks: the glowing charm is in frame the whole time */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, A([1.6, 1.2, 3.0], [0.3, 1.0, 0.2], 30, { creep: 0.1 })], ["Reverse", A([1.4, 1.2, 3.2], [0.4, 1.0, 0.2], 24, { creep: 0.05 })], ["dropped", A([1.3, 0.9, 2.6], [0.5, 0.6, 0.3], 34, { creep: 0.06 })], ["cracked.", A([1.0, 0.6, 2.2], [0.6, 0.12, 0.5], 40, { creep: 0.04 })]],
    actors: [ac("office", "dex", ["scared"], { at: [0.35, 0, 0.0], size: s0(ft(8)) }), ac("office", "hale", ["shock"], { mode: "sit" }), ac("office", "leo", ["shock"], { size: s0(ft(5, 4)) })],
    props: [{ id: "reverseCharm", at: [0.55, 0.95, 0.2], scale: 1.6, steps: [{ t: -1 }, { word: "cracked." }], ball: [{ kind: "rest", t: 0, at: [0.55, 0.95, 0.2] } as BallSeg, { ...w("dropped", 0.1), kind: "flight", from: [0.55, 0.95, 0.2], to: [0.6, 0.07, 0.5], dur: 0.8, apex: 0.1 } as BallSeg, { ...w("dropped", 0.9), kind: "rest", at: [0.6, 0.07, 0.5] } as BallSeg] } as unknown as PropS, ht("dex", "8'0\"", SHOW)] }],
  /* 26 it shatters (glitch cut #4 on "shattered", bass drop, purple ring) */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, A([0.6, 0.5, 1.7], [0.6, 0.15, 0.5], 40, { creep: 0.08 })]],
    actors: [ac("office", "dex", ["shock"], { at: [0.35, 0, 0.0], size: s0(ft(8)) }), ac("office", "hale", ["shock"], { mode: "sit" }), ac("office", "leo", ["shock"], { size: s0(ft(5, 4)) })],
    props: [{ id: "reverseCharm", at: [0.6, 0.07, 0.5], scale: 1.3, steps: [{ t: -1 }, { t: -1 }, { word: "shattered." }], ball: [{ kind: "rest", t: 0, at: [0.6, 0.07, 0.5] } as BallSeg] } as unknown as PropS], shake: [{ word: "shattered." }] as never }],
  /* 27 the great reversal: 8'0" -> 5'0" -> 2'0" -> 0'6" (Hale lifts 2' Dex onto the desk) */ [
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "Two" }, cuts: [[null, lo("office", "dex", 8, 3.2, 24, { creep: 0.1, at: [0.35, 0, 0.0], sz: ft(8) }), true], ["Eight", A([1.4, 1.0, 2.6], [0.35, 1.0, 0.0], 24, { creep: 0.1 })], ["Five", cu("office", "dex", 0, 3.0, 40, { creep: 0.1, at: [0.35, 0, 0.0], sz: ft(5) })]],
      actors: [ac("office", "dex", ["scared"], { at: [0.35, 0, 0.0], size: [...s0(ft(8)), sk("Five", ft(5), { dt: -0.05, dur: 0.5 })], gesture: "spread" }), ac("office", "hale", ["shock"], { mode: "sit" }), ac("office", "leo", ["smile"], { size: s0(ft(5, 4)) })],
      props: [ht("dex", "8'0\">5'0\"", [{ t: 0.1 }, { word: "Five" }]), puff("dex", "down", "Five", { lift: -0.6 }), { id: "ceilingLamp", variant: "0", at: [0.35, 0.4, -0.5], steps: SHOW } as PropS] },
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "Six" }, cuts: [[null, cu("office", "dex", 0, 2.2, 50, { creep: 0.1, at: [0.35, 0, 0.0], sz: ft(2) })]],
      actors: [ac("office", "dex", ["scared"], { at: [0.35, 0, 0.0], size: [...s0(ft(5)), sk("Two", ft(2), { dt: -0.05, dur: 0.5 })], gesture: "spread" }), ac("office", "hale", ["shock"], { mode: "sit" })],
      props: [ht("dex", "5'0\">2'0\"", [{ t: 0.1 }, { word: "Two" }]), puff("dex", "down", "Two", { lift: -0.3, scale: 0.8 })] },
    { sc: "office", amb: "elb_principal", light: "interior", cuts: [[null, A([1.2, 1.5, 1.4], [0.1, 1.0, -1.2], 28, { creep: 0.08 })], ["inches.", A([0.1, 1.1, -0.6], [0.0, 0.92, -1.2], 60, { creep: 0.05 }), true]],
      actors: [ac("office", "dexT", ["scared"], { at: [0.0, 0.84, -1.2], size: [...s0(ft(2)), sk("Six", ft(0, 6), { dt: -0.05, dur: 0.4 })], gesture: "spread" }), ac("office", "hale", ["shock"], { mode: "sit", gesture: "hold" })],
      props: [ht("dexT", "2'0\">0'6\"", [{ t: 0.1 }, { word: "Six" }], 0.03, 0.18), puff("dexT", "down", "Six", { lift: -0.05, scale: 0.35 })] }],
  /* 28 six-inch Dex stands on the desk beside a pencil taller than he is (extreme macro bird's-eye) */ [
    { sc: "office", amb: "elb_principal", light: "interior", until: { word: "next" }, cuts: [[null, A([0.5, 1.1, -0.45], [0.16, 0.95, -1.2], 30, { creep: 0.04 })], ["desk,", A([0.85, 1.0, -0.65], [0.2, 0.95, -1.2], 45, { creep: 0.04 })]],
      actors: [ac("office", "dexT", ["scared"], { at: [0.0, 0.84, -1.2], size: s0(ft(0, 6)), gesture: "hang" })],
      props: [{ id: "giantPencil", at: [0.12, 0.84, -1.25], steps: SHOW } as PropS, { id: "coffeeMug", at: [0.3, 0.84, -1.3], scale: 1.5, steps: SHOW } as PropS, ht("dexT", "0'6\"", SHOW, 0.03, 0.18)] },
    { sc: "office", amb: "elb_principal", light: "interior", cuts: [[null, A([0.45, 1.0, -0.4], [0.15, 0.92, -1.2], 28, { creep: 0.04 })], ["taller", A([0.7, 0.9, -0.5], [0.3, 1.0, -1.25], 55, { creep: 0.04 })]],
      actors: [ac("office", "dexT", ["nervous"], { at: [0.0, 0.84, -1.2], size: s0(ft(0, 6)), gesture: "hang", slump: 0.4 })],
      props: [{ id: "giantPencil", at: [0.12, 0.84, -1.25], steps: SHOW } as PropS] }],
  /* 29 Dex: Uh. Guys? (a tiny wave) */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, A([0.0, 1.0, -0.7], [0.0, 0.88, -1.2], 65, { creep: 0.05 })]],
    actors: [ac("office", "dexT", ["scared", "nervous", 0.8], { at: [0.0, 0.84, -1.2], size: s0(ft(0, 6)), gesture: "wave" })], props: [ht("dexT", "0'6\"", SHOW, 0.03, 0.18)] }],
  /* 30 Hale lifts his coffee mug and looks down over his glasses */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, A([0.9, 1.3, 0.6], [0.0, 0.95, -1.7], 30, { creep: 0.08 })], ["looked", A([0.5, 1.15, -0.4], [0.0, 0.85, -1.2], 60, { creep: 0.06 })]],
    actors: [ac("office", "hale", ["stern", "suspicious", 1.8], { mode: "sit", gesture: "hold", hold: "coffeeMugHeld" }), ac("office", "dexT", ["scared"], { at: [0.0, 0.84, -1.2], size: s0(ft(0, 6)) })], props: [{ id: "coffeeMug", at: [0.3, 0.84, -1.3], scale: 1.5, steps: SHOW } as PropS] }],
  /* 31 Hale: Detention, Dex. (the slip, the pen scratch) */ [{ sc: "office", amb: "elb_principal", light: "interior",
    cuts: [[null, A([0.7, 1.4, 0.5], [0.1, 0.95, -1.6], 34, { creep: 0.06 })], ["month.", A([0.3, 1.1, -0.45], [0.3, 0.83, -0.95], 70, { creep: 0.06 })]],
    actors: [ac("office", "hale", ["stern"], { mode: "sit", gesture: "write" }), ac("office", "dexT", ["sad"], { at: [0.0, 0.84, -1.2], size: s0(ft(0, 6)), slump: 0.5 })], props: [{ id: "detentionSlip", at: [0.3, 0.85, -0.95], steps: SHOW } as PropS] }],
  /* 32 the callback: Leo lies, crossed fingers, pop, 5'4" -> 4'4" */ [
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "Not" }, cuts: [[null, A([0.9, 1.35, 3.0], [-0.1, 1.2, -0.4], 30, { creep: 0.1 })], ["proud.", cu("hall", "leo", -8, 2.8, 50, { creep: 0.12, at: [0.2, 0, 0.0], sz: ft(5, 4) })]],
      actors: [ac("hall", "leo", ["smile"], { at: [0.2, 0, 0.0], size: s0(ft(5, 4)), gesture: "crossArms" }), ac("hall", "sam", ["smile"], { at: [-1.1, 0, -0.6], size: s0(ft(4, 6)) })], props: [ht("leo", "5'4\"", SHOW), ht("sam", "4'6\"", SHOW)] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "Pop." }, cuts: [[null, cu("hall", "leo", 8, 2.4, 70, { creep: 0.12, at: [0.2, 0, 0.0], sz: ft(5, 4) })]],
      actors: [ac("hall", "leo", ["grin"], { at: [0.2, 0, 0.0], size: s0(ft(5, 4)), gesture: "hang", keys: [{ t: 0, expr: "grin", gesture: "hang", turn: 0.6 }, { t: 1.0, d: 0.3, expr: "smile", gesture: "hang", turn: 0.6, tilt: 3 }] })], props: [ht("leo", "5'4\"", SHOW)] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, cu("hall", "leo", 0, 2.6, 40, { creep: 0.1, at: [0.2, 0, 0.0], sz: ft(5) }), true]],
      actors: [ac("hall", "leo", ["shock", "sad", 1.0], { at: [0.2, 0, 0.0], size: [...s0(ft(5, 4)), sk("Pop.", ft(4, 4))], gesture: "coverMouth" })], props: [ht("leo", "5'4\">4'4\"", [{ t: 0.1 }, { word: "Pop." }]), puff("leo", "down", "Pop.")], shot: { hold: 0.9 } }],
];
const SETLIGHT: Record<string, string> = { hall: "e4Hallway", cafe: "e4Cafe", class: "e4Classroom", dusk: "e4Court", office: "e4Principal" };
/** a segment's camera beats: the opening camera, then a hard cut (or a snap-zoom swoop) on each named word */
const beatsOf = (cuts: Cut[]) => cuts.length < 2 ? {} : { cams: cuts.map(([wd, cam, sw, gl], j) => (j === 0 ? { t: 0, ...cam, blockOk: true } : { word: wd!.split("#")[0], n: Number(wd!.split("#")[1] ?? 1), ...cam, ...(sw ? { swoop: 0.3 } : gl ? { glide: gl } : { cut: true }), blockOk: true })) } as { cams: NonNullable<Storyboard["shots"][number]["cams"]> };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'—-]/g, "");
/** the token index of the n-th word in a line (exact match first, then a prefix) */
const tokIdx = (text: string, word: string, n = 1) => { const toks = text.split(/\s+/).map(norm), key = norm(word); const ex = toks.map((t, i) => (t === key ? i : -1)).filter((i) => i >= 0); const pre = toks.map((t, i) => (t.startsWith(key) ? i : -1)).filter((i) => i >= 0); return (ex.length >= n ? ex : pre)[n - 1] ?? 0; };
/** camera beats dropped to hold the 1.5-2 s pacing target: "line:word" (pacing pass, 28 Nov) */
const DROP = new Set(["four", "Mia", "slid", "broke", "Taller", "aced", "lies", "reverse", "vanished.", "saw", "up,", "pull", "about", "looked", "month.", "taller", "Park", "dusk,", "whispered", "proud.", "foot."]);
const shotsOf = () => S.flatMap(([w0, text, snd], i) => {
  const segs = SEGS[i].map((g) => ({ ...g, cuts: g.cuts.filter((c, j) => j === 0 || !DROP.has(String(c[0]))) })), toks = text.split(/\s+/).filter(Boolean), starts = segs.map((_, j) => (j === 0 ? 0 : tokIdx(text, segs[j - 1].until!.word, segs[j - 1].until!.n ?? 1)));
  return segs.map((sg, j) => {
    const from = starts[j], to = j + 1 < segs.length ? starts[j + 1] : toks.length, slice = toks.slice(from, to).join(" ");
    const mine = (snd ?? []).flatMap(([word, n, name, gain, delay]) => {
      const key = norm(word), nt = toks.map(norm), ex = nt.map((t, q) => (t === key ? q : -1)).filter((q) => q >= 0), pre = nt.map((t, q) => (t.startsWith(key) ? q : -1)).filter((q) => q >= 0), L = ex.length >= n ? ex : pre, k = L[n - 1] ?? 0;
      if (k < from || k >= to) return [];
      return [{ word, n: L.filter((q) => q >= from && q <= k).length, name, ...(gain ? { gain } : {}), ...(delay ? { delay } : {}) }];
    });
    const last = j === segs.length - 1, say = { text: slice, who: w0 } as Line;
    return { set: SETLIGHT[sg.sc], light: sg.light ?? "interior", ambience: sg.amb, camera: sg.cuts[0][1], ...beatsOf(sg.cuts), say, hold: last ? 0.05 : 0,
      props: sg.props ?? [], actors: sg.actors, ...(mine.length ? { sfx: mine } : {}), ...(sg.shake ? { shake: sg.shake } : {}), ...(sg.shot ?? {}), note: `${w0}: ${slice}` } as Storyboard["shots"][number];
  });
});

export const REVERSE_LIE_1: Storyboard = {
  id: "reverse-lie-1", title: "The Reverse-Lie World",
  cast: { leo: "leoHoodie", dex: "dexJ", dexT: "dexJ", sam: "kidA", tia: "kidC", mia: "kidE", kidA: "kidB", kidB: "kidD", kidC: "kidF", kidD: "kidA", kidE: "kidE", kidF: "kidF", park: "coach", lee: "mrsLee", hale: "hale" },
  voice: "leo", voices: { leo: "leo", dex: "e4Rival", dexT: "e4Rival", hale: "kdCoach" }, narration: "continuous",
  captionStyle: "viral", captionKeys: ["lie", "shrinks", "pop", "Dex", "grew", "trick", "charm", "Reverse", "truth", "stole", "shattered", "Six", "inches", "Detention"],
  // Morning Mood, the channel's signature score (assets/music/morning-mood.mp3, public domain), straight through; it ducks 8 dB under every shrink / grow pop, the charm hits and the shatter
  music: { file: "morning-mood", gain: 0 },
  crowdSfx: true,
  wordSfxMap: { lie: null, six: null, seven: null, broke: null, pizza: null, mug: null, dropped: null },
  engine: 4, motionBlur: true, controlledBlur: true,
  blurIn: { dur: 0.45, px: 14 },
  glitch: [{ word: "Dex", n: 1 }, { word: "Behind", n: 1 }, { word: "marched", n: 1 }, { word: "shattered", n: 1 }],
  clarity: {
    premise: "In a world where every lie shrinks you by a foot, Dex is the biggest liar in school and seven feet tall because of a stolen Reverse Charm; Leo tricks him into one true confession in front of the principal, the charm shatters and Dex shrinks to six inches.",
    facts: [
      { fact: "every lie shrinks you by one foot", said: "every lie you tell shrinks you by one foot" },
      { fact: "the rule is demonstrated: a lie, a pop, a lost foot", said: "Tell one lie, and pop. You lose a foot" },
      { fact: "Dex is the one person who lies and grows", said: "he didn't shrink. He grew" },
      { fact: "the growth is a trick", said: "That's not luck. That's a trick" },
      { fact: "the trick is a stolen purple charm", said: "It flips the rule, so every lie makes him bigger instead of smaller" },
      { fact: "one true word breaks the charm", said: "one true word should break it" },
      { fact: "Leo needs Dex to tell the truth", said: "I just needed Dex to tell the truth" },
      { fact: "the trophy theft is the lie that gets Dex to eight feet", said: "the school trophy vanished" },
      { fact: "Dex blurts the truth and the charm cracks and shatters", said: "The truth. Out loud. And the Reverse Charm dropped out of his pocket, glowing, and cracked" },
      { fact: "every lie reverses at once", said: "Every lie Dex had ever told reversed at once" },
      { fact: "the punishment", said: "Detention, Dex. For a month" },
    ],
  },
  shots: shotsOf(),
};

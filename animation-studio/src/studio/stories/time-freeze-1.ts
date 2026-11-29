// EPISODE 5: "The Time-Freeze Paradox" (productions/time-freeze-1/script.md): Engine 4 + 4.5. Everyone can freeze time for ten seconds a day; Dex abuses it on Leo every day until Leo
// finds a library poster (a double freeze locks a frozen person for three hours), baits Dex into freezing in gym class, freezes time himself at 0:01 of Dex's freeze (by willpower: nobody
// moves a muscle), and leaves Dex locked in mid-air with a basketball two inches from his nose. 6 rooms/lights: gym (normal), gym (frozen blue), gym (purple lock), classroom, cafeteria,
// hallway, library. Morning Mood is the score (-14 LUFS, scored + no-music dual export) with ONE hard silence (about 1 s) before the double-freeze bass drop. Engine 4.5: springWords,
// snaps on long lines, paired comic overlays, declared surfaces, `airborne` frozen Dex, `frozen` statues. Opens with a 0.45 s un-blur and an ice-crack.
import type { Storyboard, Line } from "../story/types";
import { fovMm, blurMm } from "../engine4/camera";
import { type PlayMove, type BallSeg, type When2 } from "../engine4/motion";

type V = [number, number, number];
type Who = "narrator" | "dex" | "leo" | "hale";
type Snd = [string, number, string, number?, number?][];
const S: [Who, string, Snd?][] = [
  /* 1 */ ["narrator", "In my world, everyone can freeze time for ten seconds a day—so why is the school bully frozen in mid-air for three hours?", [["In", 1, "el_ice_crack", -2, 0], ["In", 1, "el_freeze_whoosh", -4, 0], ["everyone", 1, "viral_camera_flash", -10, 0.8], ["bully", 1, "viral_camera_flash", -10, 0.2], ["hours?", 1, "el_timer_urgent", -8, 0]]],
  /* 2 */ ["narrator", "Hit your freeze, and the whole world stops. Ten seconds, once a day, and only you can move.", [["freeze,", 1, "el_freeze_whoosh", -2, -0.05], ["stops.", 1, "el_ice_tinkle", -8, 0]]],
  /* 3 */ ["narrator", "Mia froze time to peek at the test answer. Three seconds. Her timer dropped to seven.", [["froze", 1, "el_freeze_whoosh", -3, -0.05], ["Three", 1, "el_timer_tick", -8, 0], ["seven.", 1, "el_unfreeze_pop", -4, -0.1]]],
  /* 4 */ ["narrator", "At lunch, Tom froze time to grab the last burger. One blink, and it was in his hand.", [["froze", 1, "el_freeze_whoosh", -3, -0.05], ["blink,", 1, "el_unfreeze_pop", -4, -0.05]]],
  /* 5 */ ["narrator", "Everybody cheats a little. A peek here, a snack there. But nobody cheats like Dex.", [["Dex.", 1, "el_locker_slam", -6, 0]]],
  /* 6 */ ["narrator", "Dex spent his ten seconds on me. Every. Single. Day.", [["Dex", 1, "el_glitch_cut", -2, -0.05], ["Every.", 1, "el_timer_tick", -8, 0], ["Single.", 1, "el_timer_tick", -8, 0], ["Day.", 1, "el_timer_tick", -8, 0]]],
  /* 7 */ ["narrator", "Monday, he froze time and tied my shoelaces together. I stood up, and went face first into the lockers.", [["froze", 1, "el_freeze_whoosh", -3, -0.05], ["tied", 1, "el_knot_tug", -4, 0], ["face", 1, "el_unfreeze_pop", -4, -0.3], ["lockers.", 1, "el_locker_slam", -2, -0.3]]],
  /* 8 */ ["narrator", "Tuesday, he froze time and swapped my lunch for a sweaty gym shoe.", [["froze", 1, "el_freeze_whoosh", -3, -0.05], ["swapped", 1, "el_unfreeze_pop", -6, 0]]],
  /* 9 */ ["dex", "Enjoy your lunch, Leo.", []],
  /* 10 */ ["narrator", "Wednesday, he froze time and emptied a whole bottle of water over my head. Then he unfroze and laughed.", [["froze", 1, "el_freeze_whoosh", -3, -0.05], ["emptied", 1, "el_ice_tinkle", -6, 0], ["unfroze", 1, "el_water_splash", -2, 0.0]]],
  /* 11 */ ["narrator", "I was done being a puddle. I needed a way to freeze Dex back.", [["freeze", 1, "el_will_pulse", -10, 0]]],
  /* 12 */ ["narrator", "So I hid in the library, and found a warning poster taped to a shelf.", [["library,", 1, "el_glitch_cut", -2, -0.05], ["poster", 1, "viral_ding", -12, 0]]],
  /* 13 */ ["narrator", "Never freeze a frozen person. A double freeze locks them in place for three hours.", [["locks", 1, "el_ice_lock", -8, 0]]],
  /* 14 */ ["narrator", "Three hours. All I needed was for Dex to freeze first. Then I'd freeze him back.", [["Three", 1, "viral_ding", -10, 0]]],
  /* 15 */ ["narrator", "The next day, in gym class, Mr. Park handed out basketballs. Dex always aims at me.", [["handed", 1, "whoosh_short", -8, 0]]],
  /* 16 */ ["leo", "Bet you can't even hit me, Dex.", []],
  /* 17 */ ["dex", "Watch me.", [["Watch", 1, "el_shockwave", -8, 0]]],
  /* 18 */ ["narrator", "He leapt, the ball cocked back, aimed at my face. And he hit his freeze.", [["leapt,", 1, "whoosh_short", -4, 0], ["freeze.", 1, "el_glitch_cut", -2, -0.05], ["freeze.", 1, "el_freeze_whoosh", 0, -0.05], ["freeze.", 1, "el_ice_crack", -2, 0]]],
  /* 19 */ ["narrator", "The whole gym went still and blue. Ten seconds. Everyone frozen, even me. But a freeze starts when you decide, not when you move.", [["still", 1, "el_ice_tinkle", -8, 0]]],
  /* 20 */ ["narrator", "Nine. Eight. Seven. I stayed a statue.", [["Nine.", 1, "el_timer_tick", -6, 0], ["Eight.", 1, "el_timer_tick", -6, 0], ["Seven.", 1, "el_timer_tick", -6, 0]]],
  /* 21 */ ["narrator", "At one second left, I froze time myself. A freeze inside his freeze.", [["one", 1, "el_timer_urgent", -4, 0], ["froze", 1, "el_will_pulse", -2, -0.05], ["inside", 1, "el_double_freeze", -2, 0]]],
  /* 22 */ ["narrator", "Dex's timer glitched. Locked. Three hours.", [["glitched.", 1, "el_glitch_cut", -2, -0.05], ["glitched.", 1, "el_ice_lock", 0, -0.05], ["glitched.", 1, "el_bass_drop", -2, -0.05]]],
  /* 23 */ ["narrator", "I walked around him, took the ball from his hand, and set it two inches from his nose.", [["took", 1, "whoosh_short", -8, 0], ["set", 1, "el_ice_tinkle", -8, 0]]],
  /* 24 */ ["narrator", "Then time started again. For everyone but Dex.", [["started", 1, "el_unfreeze_pop", -2, -0.05]]],
  /* 25 */ ["narrator", "Kids laughed. Kids took photos. Dex hung in the air, eyes crossed on the ball.", [["laughed.", 1, "el_gym_cheer", -10, 0], ["photos.", 1, "viral_camera_flash", -8, 0.0], ["photos.", 1, "viral_camera_flash", -10, 0.3]]],
  /* 26 */ ["narrator", "Principal Hale walked in, looked up, and hung a sign on his shoe: Do not touch.", [["walked", 1, "el_door_bang", -8, 0], ["sign", 1, "whoosh_short", -8, 0]]],
  /* 27 */ ["hale", "Nobody touch him. Nobody photograph him. Okay. One photo.", [["photo.", 1, "viral_camera_flash", -4, 0]]],
  /* 28 */ ["narrator", "He hung there through lunch, through math, and through the fire drill.", [["fire", 1, "el_alarm", -10, 0]]],
  /* 29 */ ["narrator", "Dex unfreezes at three o'clock. It's 2:59, and I'm already running.", [["unfreezes", 1, "el_ice_tinkle", -6, 0], ["running.", 1, "whoosh_short", -4, 0]]],
];

// ---- where everyone stands, per scene: [x, floor y (or surface top), z]
const POS: Record<string, Record<string, V>> = {
  gym: { dex: [0.2, 1.25, -2.2], dexG: [0.2, 0, -2.2], leo: [-1.0, 0, 0.8], park: [3.2, 0, -0.8], tia: [0.2, 0, 1.6], kidA: [-2.2, 0, -0.6], kidB: [2.2, 0, -0.4], kidC: [-1.7, 0, 1.2], kidE: [1.8, 0, 1.0], kidF: [-2.8, 0, -2.6], sam: [2.8, 0, -2.8], hale: [3.6, 0, 3.0], lee: [-3.0, 0, -0.8] },
  class: { mia: [0, 0.46, 1.1], miaS: [-1.0, 0, -2.5], lee: [-1.5, 0, -2.0], kidA: [-0.9, 0, -1.2], kidB: [0.9, 0, 0.2], kidC: [-0.9, 0, 1.5], kidE: [0.9, 0, 2.2], leo: [0.9, 0, -0.4], dex: [-0.9, 0, 0.3] },
  cafe: { tom: [-2.1, 0, -2.8], leo: [1.8, 0, 0.2], kidA: [-2.1, 0, -1.6], kidB: [-2.1, 0, -4.0], kidC: [-2.1, 0, -0.6], kidE: [-1.7, 0, 0.9] },
  hall: { leo: [0.5, 0, 0.5], dex: [-0.6, 0, -1.6], kidA: [-1.5, 0, -3.0], kidB: [1.5, 0, -3.4], kidE: [1.45, 0, -1.9] },
  lib: { leo: [0.4, 0, 1.3] },
};
const CROWN: Record<string, number> = { leo: 1.31, dex: 1.28, dexG: 1.28, mia: 0.8, miaS: 1.3, tom: 1.3, park: 1.6, lee: 1.35, hale: 1.7, tia: 1.3, kidA: 1.3, kidB: 1.3, kidC: 1.3, kidE: 1.3, kidF: 1.3, sam: 1.3 };
type C = Storyboard["shots"][number]["camera"];
type K = NonNullable<Storyboard["shots"][number]["actors"][number]["keys"]>;
const rad = Math.PI / 180;
const A = (pos: V, look: V, mm: number, o: { creep?: number; roll?: number } = {}): C => ({ move: "at" as const, pos, look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o }) as never;
type Opt = { creep?: number; roll?: number; at?: V };
const view = (sc: string, who: string, deg: number, d: number, mm: number, y: number | undefined, o: Opt = {}): C => {
  const p = o.at ?? POS[sc][who], H = (d * 24) / mm, centre = p[1] + CROWN[who] - 0.12 - 0.1 * H;
  return A([p[0] + Math.sin(deg * rad) * d, y ?? centre, p[2] + Math.cos(deg * rad) * d], [p[0], centre, p[2]], mm, o);
};
const cu = (sc: string, who: string, deg = 0, d = 3.0, mm = 50, o: Opt = {}) => view(sc, who, deg, d, Math.round(mm * 0.8), undefined, o);
const lo = (sc: string, who: string, deg = 0, d = 2.6, mm = 35, o: Opt = {}) => view(sc, who, deg, d, mm, (o.at?.[1] ?? POS[sc][who]?.[1] ?? 0) + 0.3, o);
type Cut = [string | null, C, boolean?, number?];
type Face = [string, string?, number?];
type Ex = { keepFace?: boolean; at?: V; play?: PlayMove[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string; frozen?: boolean | { from?: number; to?: number }[]; airborne?: boolean; snaps?: NonNullable<Storyboard["shots"][number]["actors"][number]["snaps"]>; talk?: [number, number][] };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: "camera" as const, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.frozen !== undefined ? { frozen: ex.frozen } : {}), ...(ex.airborne ? { airborne: true } : {}), ...(ex.snaps ? { snaps: ex.snaps } : {}), ...(ex.talk ? { talk: ex.talk } : {}) };
};
type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
type Seg = { sc: string; amb: Amb; light?: Light; until?: { word: string; n?: number }; cuts: Cut[]; actors: ReturnType<typeof ac>[]; props?: PropS[]; shake?: (number | { word: string; n?: number })[]; shot?: Partial<Storyboard["shots"][number]> };
type Amb = "elb_gym_crowd" | "elb_classroom" | "elb_cafe" | "elb_school_hall" | "elb_library" | "elb_freeze_void";
type Light = "day" | "night" | "interior";
const w = (word: string, dt = 0, n = 1): When2 => ({ word, n, dt });
const SHOW = [{ t: -1 }];
type St = ({ t: number } | { word: string; n?: number })[];
/** a Lane 4 overlay hovered on an actor: id, who, side, lift, steps, scale */
const ov = (id: string, who: string, side: 1 | -1, lift: number, steps: St = SHOW, scale = 0.75): PropS => ({ id, at: [0, 0, 0] as V, scale, hover: { who, side, lift }, steps }) as PropS;
const tmr = (who: string, variant: string, steps: St, lift = 0.28): PropS => ({ id: "freezeTimer", variant, at: [0, 0, 0] as V, scale: 1, hover: { who, side: 1 as const, lift }, steps }) as PropS;
const ice = (who: string, steps: St = SHOW, lift = -0.68) => ov("iceShell", who, 1, lift, steps, 0.8);
const tint = (variant: string, steps: St = SHOW): PropS => ({ id: "freezeTint", variant, at: [0, 0, 0] as V, scale: 1, steps }) as PropS;
/** nth global occurrence of a word (for the glitch anchors) */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'—-]/g, "");
const nth = (line: number, word: string, k = 1) => { let c = 0; for (let i = 0; i < line - 1; i++) c += S[i][1].split(/\s+/).filter((t) => norm(t) === norm(word)).length; return c + k; };

// ================================ the shot list: one entry per spoken line; a line that changes place is split on a word ================================
const GBALL = (rest?: V): PropS => ({ id: "gameBall", variant: "0,3,-9", at: [0, 0, 0] as V, scale: 1, steps: SHOW, ball: rest ? [{ kind: "rest", t: 0, at: rest } as BallSeg] : [{ kind: "hold", t: 0, who: "dex", which: "hi" } as BallSeg] }) as unknown as PropS;
const SEGS: Seg[][] = [
  /* 1 THE HOOK: Dex frozen in mid-air under a red LOCKED timer, a ball 2 in from his nose, kids laugh and photograph him */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([0.5, 0.4, 2.6], [0.2, 1.25, -2.2], 24, { creep: 0.1 })], ["freeze", A([-1.6, 1.0, 1.6], [0.2, 1.4, -2.2], 30, { creep: 0.1 })], ["everyone", A([2.6, 1.3, 4.6], [-0.3, 1.0, -0.6], 24, { creep: 0.1 })], ["bully", A([1.0, 1.35, -0.9], [0.2, 1.38, -2.2], 85, { creep: 0.05 })], ["mid-air", A([2.4, 4.2, 3.0], [0.2, 0.8, -2.0], 22, { creep: 0.08 })], ["hours?", A([0.0, 1.65, -0.5], [0.2, 1.9, -2.2], 70, { creep: 0.05 })]],
    actors: [ac("gym", "dex", ["shock"], { frozen: true, airborne: true, gesture: "raiseHand", keys: [{ t: 0, expr: "shock", gesture: "raiseHand", tilt: -8 }] }), ac("gym", "kidA", ["laugh"], { gesture: "hold", hold: "phone" }), ac("gym", "kidB", ["laugh"]), ac("gym", "kidC", ["excited"]), ac("gym", "kidE", ["laugh"], { gesture: "hold", hold: "phone", snaps: [{ word: "bully", expr: "laugh", hold: 0.8 }] }), ac("gym", "leo", ["thinking"])],
    props: [GBALL([0.2, 1.62, -1.78]), { id: "freezeTimer", variant: "L03:00:00", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: 0.4 }, steps: [{ t: 0.2 }] } as PropS, ice("dex", [{ t: 0.1 }], -0.7), ov("shockLines", "dex", -1, 0.0, [{ t: 0.3 }])] }],
  /* 2 the rule: Mia presses her freeze in class and the room goes blue and still; then Tom, in the CAFETERIA, walks among the frozen lunch line ("only you can move"), so the third room opens by 0:21 */ [
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Ten" }, cuts: [[null, A([1.2, 1.3, -1.6], [0.0, 0.9, 1.1], 30, { creep: 0.1 })], ["world", A([1.6, 1.4, 2.3], [0.0, 1.2, -1.0], 24, { creep: 0.05 })]],
      actors: [ac("class", "mia", ["determined"], { mode: "sit", gesture: "hang", snaps: [{ word: "freeze,", expr: "determined", hold: 0.6 }] }), ac("class", "lee", ["neutral"], { frozen: [{ from: 1.0 }] }), ac("class", "kidA", ["neutral"], { frozen: [{ from: 1.0 }] }), ac("class", "kidB", ["neutral"], { frozen: [{ from: 1.0 }] })],
      props: [tint("blue", [{ word: "stops." }]), ov("wristPulse", "mia", 1, -0.5, [{ word: "freeze," }, { word: "world" }]), tmr("mia", "F0:10", [{ word: "freeze," }], 0.2), ice("lee", [{ word: "stops." }]), ice("kidB", [{ word: "stops." }])] },
    { sc: "cafe", amb: "elb_freeze_void", light: "interior", cuts: [[null, A([1.8, 1.4, 1.4], [-1.4, 1.0, -2.0], 26, { creep: 0.1 })], ["only", cu("cafe", "tom", 12, 2.6, 50, { creep: 0.1, at: [-1.0, 0, -1.2] })]],
      actors: [ac("cafe", "tom", ["determined"], { at: [-1.0, 0, -1.2], gesture: "hang", snaps: [{ word: "only", expr: "grin", hold: 0.8 }] }), ac("cafe", "kidA", ["neutral"], { frozen: true }), ac("cafe", "kidC", ["neutral"], { frozen: true }), ac("cafe", "kidB", ["neutral"], { frozen: true })],
      props: [tint("blue"), tmr("tom", "F0:10>F0:05", [{ t: 0.1 }, { word: "move." }], 0.25), ice("kidA", SHOW), ice("kidC", SHOW), ice("kidB", SHOW)] }],
  /* 3 Mia peeks at the answer key on Mrs. Lee's desk; timer 0:10 > 0:07 */ [
    { sc: "class", amb: "elb_freeze_void", light: "interior", until: { word: "Her" }, cuts: [[null, A([1.2, 1.4, -0.4], [-1.3, 1.0, -2.9], 28, { creep: 0.1 })], ["peek", A([-0.2, 1.5, -2.0], [-1.4, 0.8, -3.2], 70, { creep: 0.05 })], ["Three", cu("class", "miaS", 12, 2.4, 50, { creep: 0.12 })]],
      actors: [ac("class", "miaS", ["determined", "nervous", 1.6], { snaps: [{ word: "Three", expr: "nervous", hold: 0.7 }] }), ac("class", "lee", ["neutral"], { frozen: true, gesture: "hips" }), ac("class", "kidA", ["neutral"], { frozen: true })],
      props: [tint("blue"), { id: "answerSheet", at: [-1.5, 0.78, -3.2], steps: SHOW } as PropS, tmr("miaS", "F0:10>F0:09>F0:08>F0:07", [{ t: 0.1 }, { word: "peek" }, { word: "Three" }, { word: "answer." }], 0.25), ov("sweatDrop", "miaS", -1, 0.0, [{ word: "Three" }]), ice("lee", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", cuts: [[null, A([1.2, 1.3, 0.2], [0.0, 0.9, 1.1], 30, { creep: 0.1 })], ["seven.", A([0.8, 1.1, 0.0], [0.0, 1.0, 1.1], 60, { creep: 0.05 })]],
      actors: [ac("class", "mia", ["scared", "smile", 1.0], { mode: "sit" }), ac("class", "lee", ["suspicious"], { gesture: "hips" })],
      props: [tmr("mia", "F0:07", SHOW, 0.2)] }],
  /* 4 Tom freezes time in the cafeteria and grabs the last burger */ [
    { sc: "cafe", amb: "elb_freeze_void", light: "interior", until: { word: "blink," }, cuts: [[null, A([0.3, 1.5, 0.6], [-2.2, 1.0, -2.6], 28, { creep: 0.1 })], ["burger.", A([-1.2, 1.2, -1.6], [-2.7, 0.98, -3.0], 70, { creep: 0.06 })]],
      actors: [ac("cafe", "tom", ["grin"], { gesture: "hold" }), ac("cafe", "kidA", ["neutral"], { frozen: true }), ac("cafe", "kidC", ["neutral"], { frozen: true }), ac("cafe", "kidB", ["neutral"], { frozen: true })],
      props: [tint("blue"), { id: "burgerPlate", at: [-2.75, 0.97, -3.0], steps: SHOW } as PropS, tmr("tom", "F0:10", [{ t: 0.1 }], 0.25), ice("kidA", SHOW), ice("kidC", SHOW)] },
    { sc: "cafe", amb: "elb_cafe", light: "interior", cuts: [[null, cu("cafe", "tom", 10, 2.6, 50, { creep: 0.12 })], ["hand.", A([-1.0, 1.4, -2.3], [-2.1, 1.5, -2.8], 70, { creep: 0.05 })]],
      actors: [ac("cafe", "tom", ["grin"], { gesture: "hold", hold: "burger", snaps: [{ word: "hand.", expr: "grin", hold: 0.8 }] }), ac("cafe", "kidA", ["confused"]), ac("cafe", "kidC", ["confused"])],
      props: [ov("smugSparkle", "tom", 1, 0.0, [{ word: "hand." }])] }],
  /* 5 Everybody cheats a little; nobody cheats like Dex (glitch is on L6) */ [{ sc: "cafe", amb: "elb_cafe", light: "interior",
    cuts: [[null, A([2.6, 1.4, 3.0], [-0.6, 1.1, -0.8], 26, { creep: 0.1 })], ["Dex.", cu("cafe", "leo", -8, 2.6, 50, { creep: 0.12 })]],
    actors: [ac("cafe", "leo", ["thinking", "suspicious", 3.0], { snaps: [{ word: "Dex.", expr: "suspicious", hold: 0.9 }] }), ac("cafe", "kidE", ["smile"]), ac("cafe", "kidA", ["neutral"])], props: [ov("shockLines", "leo", 1, 0.0, [{ word: "Dex." }])] }],
  /* 6 Dex spent his ten seconds on me (glitch cut #1) */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([0.3, 0.5, 3.2], [-0.5, 1.4, -1.5], 24, { creep: 0.12 })], ["Every.", cu("hall", "leo", -8, 3.0, 50, { creep: 0.1 })]],
    actors: [ac("hall", "dex", ["grin"], { gesture: "point", snaps: [{ word: "Dex", expr: "grin", hold: 0.9 }] }), ac("hall", "leo", ["nervous"], { at: [0.8, 0, 0.3] })], props: [tmr("dex", "F0:10", [{ t: 0.2 }]), ov("sweatDrop", "leo", -1, 0.0, [{ word: "Every." }])] }],
  /* 7 Monday: knotted laces, face first into the lockers */ [
    { sc: "hall", amb: "elb_freeze_void", light: "interior", until: { word: "I" }, cuts: [[null, A([1.6, 2.0, 2.8], [0.2, 0.5, -1.0], 24, { creep: 0.1 })], ["tied", A([0.5, 0.35, 0.9], [0.5, 0.1, -0.2], 85, { creep: 0.05 })]],
      actors: [ac("hall", "leo", ["neutral"], { at: [0.5, 0, -0.5], frozen: true, gesture: "hold", hold: "notebook" }), ac("hall", "dex", ["grin"], { at: [-0.1, 0, 0.5], gesture: "hang", snaps: [{ word: "froze", expr: "grin", hold: 0.8 }] })],
      props: [tint("blue"), { id: "knottedLaces", at: [0.5, 0, -0.15], steps: SHOW } as PropS, ice("leo", SHOW)] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, A([1.8, 1.0, 3.0], [0.5, 0.9, -0.3], 28, { creep: 0.1 })], ["lockers.", A([2.0, 1.2, 2.2], [1.2, 1.1, -1.0], 30, { creep: 0.06 })]],
      actors: [ac("hall", "leo", ["shock", "pained", 1.6], { at: [0.5, 0, -0.5], gesture: "coverMouth", play: [{ ...w("face", 0.0), kind: "slide", dir: 1, go: [0.7, -0.7] }], snaps: [{ word: "stood", expr: "shock", hold: 0.8 }] })],
      props: [{ id: "knottedLaces", at: [0.5, 0, -0.15], steps: SHOW } as PropS, ov("angerVein", "leo", 1, 0.0, [{ word: "lockers." }])], shake: [{ word: "lockers." }] as never }],
  /* 8 Tuesday: a sweaty gym shoe swapped into the lunch bag */ [
    { sc: "class", amb: "elb_freeze_void", light: "interior", until: { word: "swapped" }, cuts: [[null, A([-0.2, 1.3, -0.4], [-0.9, 0.95, -1.4], 40, { creep: 0.1 })]],
      actors: [ac("class", "dex", ["grin"], { at: [-0.9, 0, -0.7], gesture: "hold", hold: "gymShoe" }), ac("class", "leo", ["neutral"], { at: [-1.5, 0, 0.6], frozen: true })],
      props: [tint("blue"), ice("leo", SHOW), { id: "sweatyShoe", at: [-0.9, 0.8, -1.3], steps: SHOW } as PropS] },
    { sc: "class", amb: "elb_classroom", light: "interior", cuts: [[null, cu("class", "leo", 8, 2.6, 50, { creep: 0.12, at: [-1.5, 0, 0.6] })], ["swapped", A([-0.4, 1.1, 0.0], [-0.9, 0.85, -1.3], 70, { creep: 0.06 })], ["lunch", A([-0.8, 1.2, 1.6], [-1.5, 1.3, 0.6], 35, { creep: 0.08 })]],
      actors: [ac("class", "leo", ["shock", "disgusted", 1.4], { at: [-1.5, 0, 0.6], gesture: "hold", snaps: [{ word: "lunch", expr: "disgusted", hold: 0.9 }] })],
      props: [{ id: "sweatyShoe", at: [-0.9, 0.8, -1.3], steps: SHOW } as PropS, ov("shockLines", "leo", -1, 0.0, [{ word: "swapped" }])] }],
  /* 9 Dex: Enjoy your lunch, Leo */ [{ sc: "class", amb: "elb_classroom", light: "interior",
    cuts: [[null, cu("class", "dex", 10, 2.8, 70, { creep: 0.14, at: [-0.9, 0, -0.7] })]],
    actors: [ac("class", "dex", ["smile"], { at: [-0.9, 0, -0.7], keepFace: true, snaps: [{ word: "lunch,", expr: "smile", hold: 0.9 }] })], props: [ov("smugSparkle", "dex", 1, 0.0, [{ word: "lunch," }])] }],
  /* 10 Wednesday: a bottle of water over Leo's head */ [
    { sc: "hall", amb: "elb_freeze_void", light: "interior", until: { word: "Then" }, cuts: [[null, A([1.6, 1.5, 2.6], [0.1, 1.1, -0.2], 28, { creep: 0.1 })], ["emptied", A([0.6, 2.1, 1.2], [0.1, 1.6, -0.2], 60, { creep: 0.05 })]],
      actors: [ac("hall", "leo", ["neutral"], { at: [0.3, 0, -0.3], frozen: true }), ac("hall", "dex", ["grin"], { at: [-0.5, 0, -0.1], gesture: "hold", hold: "waterBottle" })],
      props: [tint("blue"), ice("leo", SHOW), { id: "waterPour", at: [0.3, 1.35, -0.3], steps: [{ t: 0.1 }], scale: 1 } as PropS] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "laughed." }, cuts: [[null, A([1.5, 1.4, 2.8], [0.2, 1.1, -0.2], 26, { creep: 0.1 })], ["unfroze", A([1.2, 2.0, 1.6], [0.3, 1.0, -0.3], 34, { creep: 0.06 })]],
      actors: [ac("hall", "leo", ["shock"], { at: [0.3, 0, -0.3], gesture: "coverMouth" }), ac("hall", "dex", ["laugh"], { at: [-0.9, 0, 0.4], gesture: "hips" })],
      props: [{ id: "waterPour", at: [0.3, 1.35, -0.3], steps: [{ t: -1 }, { t: 0.1 }], scale: 1 } as PropS], shake: [{ word: "unfroze" }] as never },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, cu("hall", "leo", 8, 2.8, 50, { creep: 0.12, at: [0.3, 0, -0.3] })]],
      actors: [ac("hall", "leo", ["angry"], { at: [0.3, 0, -0.3], gesture: "fists", keepFace: true, snaps: [{ word: "laughed.", expr: "angry", hold: 0.9 }] })], props: [ov("angerVein", "leo", 1, 0.0, [{ t: 0.3 }]), ov("sweatDrop", "leo", -1, 0.1, [{ t: 0.4 }])] }],
  /* 11 I was done being a puddle: a plan */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([1.6, 1.3, 2.8], [0.3, 1.0, -0.1], 30, { creep: 0.1 })], ["freeze", cu("hall", "leo", 10, 2.4, 70, { creep: 0.12, at: [0.3, 0, -0.3] })]],
    actors: [ac("hall", "leo", ["sad", "determined", 2.2], { at: [0.3, 0, -0.3], snaps: [{ word: "freeze", expr: "determined", hold: 0.9 }] })], props: [ov("wristPulse", "leo", 1, -0.5, [{ word: "freeze" }])] }],
  /* 12 the library: a warning poster taped to a shelf (glitch cut #2 on "library,") */ [
    { sc: "lib", amb: "elb_library", light: "interior", until: { word: "found" }, cuts: [[null, A([2.0, 1.5, 3.0], [-0.2, 1.1, -1.8], 24, { creep: 0.1 })]],
      actors: [ac("lib", "leo", ["nervous"], { walk: { to: [0.4, 0, -1.7], t0: 0.1, t1: 1.6, view: "back" }, at: [1.2, 0, 1.3] })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS] },
    { sc: "lib", amb: "elb_library", light: "interior", cuts: [[null, A([1.0, 1.5, -0.2], [0.0, 1.8, -4.1], 35, { creep: 0.1 })], ["poster", A([0.4, 1.9, -2.6], [0.0, 1.9, -4.15], 60, { creep: 0.04 })]],
      actors: [ac("lib", "leo", ["thinking", "shock", 1.6], { at: [0.4, 0, -1.7], gesture: "hang" })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS] }],
  /* 13 the poster: NEVER FREEZE A FROZEN PERSON; a double freeze locks them for three hours */ [{ sc: "lib", amb: "elb_library", light: "interior",
    cuts: [[null, A([0.1, 1.8, -2.4], [0.0, 1.75, -4.15], 55, { creep: 0.04 })], ["double", A([0.1, 1.7, -2.8], [0.0, 1.45, -4.15], 50, { creep: 0.04 })], ["locks", A([0.1, 1.65, -2.5], [0.0, 1.55, -4.15], 80, { creep: 0.04 })], ["in", cu("lib", "leo", 6, 2.4, 50, { creep: 0.1, at: [0.4, 0, -1.7] })]],
    actors: [ac("lib", "leo", ["shock"], { at: [0.4, 0, -1.7], gesture: "hang", snaps: [{ word: "locks", expr: "shock", hold: 0.9 }] })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS, ov("shockLines", "leo", 1, 0.0, [{ word: "locks" }])] }],
  /* 14 the plan: lightbulb */ [{ sc: "lib", amb: "elb_library", light: "interior",
    cuts: [[null, cu("lib", "leo", -8, 2.6, 50, { creep: 0.12, at: [0.4, 0, -1.7] })], ["first.", A([0.9, 1.3, 1.0], [0.4, 1.0, -1.7], 36, { creep: 0.05 })]],
    actors: [ac("lib", "leo", ["thinking", "excited", 1.4], { at: [0.4, 0, -1.7], gesture: "pointUp", snaps: [{ word: "Three", expr: "excited", hold: 0.9 }] })], props: [ov("shockLines", "leo", 1, 0.0, [{ word: "Three" }]), ov("smugSparkle", "leo", -1, 0.0, [{ word: "first." }]), ov("wristPulse", "leo", 1, -0.55, [{ word: "first." }])] }],
  /* 15 gym class: Mr. Park hands out basketballs */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([1.0, 1.5, 4.8], [0.4, 1.1, -0.5], 26, { creep: 0.1 })], ["aims", cu("gym", "dexG", 6, 3.0, 50, { creep: 0.12 })]],
    actors: [ac("gym", "park", ["stern"], { gesture: "offer" }), ac("gym", "kidA", ["smile"], { gesture: "hold", hold: "basketball" }), ac("gym", "kidB", ["smile"]), ac("gym", "dexG", ["grin"], { gesture: "hold", hold: "basketball", snaps: [{ word: "aims", expr: "grin", hold: 0.9 }] }), ac("gym", "leo", ["nervous"])], props: [] }],
  /* 16 Leo: Bet you can't even hit me */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, lo("gym", "leo", 8, 2.6, 28, { creep: 0.1 })]],
    actors: [ac("gym", "leo", ["smile"], { gesture: "spread", keepFace: true, snaps: [{ word: "hit", expr: "grin", hold: 0.9 }] }), ac("gym", "dexG", ["angry"])], props: [ov("smugSparkle", "leo", 1, 0.0, [{ word: "hit" }])] }],
  /* 17 Dex: Watch me */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, cu("gym", "dexG", 0, 2.6, 70, { creep: 0.14 })]],
    actors: [ac("gym", "dexG", ["angry"], { keepFace: true, gesture: "fists", snaps: [{ word: "Watch", expr: "angry", hold: 0.9 }] })], props: [ov("angerVein", "dexG", 1, 0.0, [{ word: "Watch" }])], shake: [{ word: "Watch" }] as never }],
  /* 18 he leaps, ball cocked, and hits his freeze (glitch cut #3 on "freeze.", the frost ring ripples over the gym) */ [
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "And" }, cuts: [[null, lo("gym", "dexG", 12, 3.0, 24, { creep: 0.12 })], ["leapt,", A([2.4, 1.3, 2.4], [0.2, 1.2, -2.0], 28, { creep: 0.1 })], ["face.", A([0.0, 1.4, -0.6], [0.2, 1.5, -2.2], 50, { creep: 0.08 })]],
      actors: [ac("gym", "dex", ["angry"], { at: [0.2, 0.0, -2.2], gesture: "raiseHand", play: [{ ...w("leapt,", -0.2), kind: "pullup", rise: 1.2, dir: 1 }], snaps: [{ word: "leapt,", expr: "angry", hold: 0.9 }] }), ac("gym", "leo", ["nervous"]), ac("gym", "kidA", ["shock"]), ac("gym", "kidB", ["shock"])],
      props: [GBALL(), ov("angerVein", "dex", 1, 0.0, SHOW)] },
    { sc: "gym", amb: "elb_freeze_void", light: "interior", cuts: [[null, A([0.5, 1.2, 1.4], [0.2, 1.5, -2.2], 70, { creep: 0.06 })], ["freeze.", A([2.6, 1.6, 4.6], [0.0, 1.1, -0.8], 22, { creep: 0.08 })]],
      actors: [ac("gym", "dex", ["angry"], { frozen: [{ from: 0.5 }], airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["shock"], { frozen: [{ from: 0.6 }] }), ac("gym", "kidA", ["shock"], { frozen: [{ from: 0.6 }] }), ac("gym", "kidB", ["shock"], { frozen: [{ from: 0.6 }] })],
      props: [GBALL(), ov("shockLines", "dex", -1, 0.0, [{ word: "hit" }]), { id: "frostRing", variant: "blue", at: [0.2, 0, -2.2], steps: [{ word: "freeze." }] } as PropS, tint("blue", [{ word: "freeze." }]), tmr("dex", "F0:10", [{ word: "freeze." }], 0.4), ov("sweatDrop", "leo", -1, 0.1, [{ word: "freeze." }])] }],
  /* 19 the whole gym still and blue; only Leo's eyes move (willpower) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([2.4, 5.2, 3.6], [0.0, 0.6, -1.4], 22, { creep: 0.08 })], ["even", cu("gym", "leo", 6, 2.4, 70, { creep: 0.12 })], ["decide,", A([-1.2, 1.4, -0.4], [0.2, 1.5, -2.2], 40, { creep: 0.08 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined"], { frozen: true, snaps: [{ word: "decide,", expr: "determined", hold: 1.0, look: [1.2, 0] }] }), ac("gym", "kidA", ["shock"], { frozen: true }), ac("gym", "kidB", ["shock"], { frozen: true }), ac("gym", "park", ["shock"], { frozen: true }), ac("gym", "kidC", ["shock"], { frozen: true })],
    props: [GBALL(), tint("blue"), tmr("dex", "F0:10>F0:09", [{ t: 0.1 }, { word: "move." }], 0.4), ice("kidA", SHOW), ice("leo", SHOW), ice("park", SHOW), ov("wristPulse", "leo", 1, -0.55, [{ word: "decide," }])] }],
  /* 20 Nine. Eight. Seven. I stayed a statue */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.4, 1.5, 1.4], [0.2, 1.8, -2.2], 32, { creep: 0.04 })], ["statue.", cu("gym", "leo", 8, 2.6, 50, { creep: 0.1 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined"], { frozen: true })],
    props: [GBALL(), tint("blue"), tmr("dex", "F0:09>F0:08>F0:07>F0:06", [{ t: 0.1 }, { word: "Nine." }, { word: "Eight." }, { word: "Seven." }], 0.4), ov("sweatDrop", "leo", -1, 0.1, [{ word: "statue." }]), ice("leo", SHOW)] }],
  /* 21 At one second left I froze time myself: nobody moves a muscle, only the wrist band erupts purple (willpower) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.4, 1.5, 1.4], [0.2, 1.8, -2.2], 32, { creep: 0.04 })], ["froze", cu("gym", "leo", 6, 3.4, 50, { creep: 0.1 })], ["inside", A([2.6, 1.6, 4.6], [0.0, 1.1, -0.8], 22, { creep: 0.08 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined", "smile", 1.6], { frozen: true, gesture: "hang", snaps: [{ word: "myself.", expr: "smile", hold: 1.0 }] }), ac("gym", "kidA", ["shock"], { frozen: true }), ac("gym", "kidB", ["shock"], { frozen: true })],
    props: [GBALL(), tint("blue>purple", [{ t: 0.1 }, { word: "inside" }]), tmr("dex", "F0:02>F0:01", [{ t: 0.1 }, { word: "one" }], 0.4), ov("wristPulse", "leo", 1, -0.55, [{ word: "froze" }, { word: "time" }]), ov("smugSparkle", "leo", 1, 0.0, [{ word: "myself." }]), { id: "frostRing", variant: "purple", at: [-1.0, 0, 0.8], steps: [{ word: "inside" }] } as PropS] }],
  /* 22 Dex's timer glitches and LOCKS: three hours (glitch cut #4 on "glitched.", the bass drop; the tint cracks to purple) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.4, 1.5, 1.4], [0.2, 1.8, -2.2], 32, { creep: 0.05 })], ["glitched.", A([1.6, 1.5, 1.8], [0.2, 1.8, -2.2], 30, { creep: 0.08 })], ["Three", cu("gym", "dex", 0, 3.8, 60, { creep: 0.1, at: [0.2, 1.25, -2.2] })]],
    actors: [ac("gym", "dex", ["angry", "shock", 1.4], { frozen: true, airborne: true, gesture: "raiseHand", snaps: [{ word: "Locked.", expr: "shock", hold: 1.0 }] }), ac("gym", "leo", ["smile"], { frozen: true })],
    props: [GBALL(), tint("blue>purple>purple", [{ t: 0.1 }, { word: "glitched." }]), tmr("dex", "F0:01>L03:00:00", [{ t: 0.1 }, { word: "glitched." }], 0.4), { id: "iceLock", at: [0.2, 1.25, -2.2], scale: 1, hover: { who: "dex", side: 1, lift: -0.55 }, steps: [{ word: "Locked." }] } as unknown as PropS, ov("iceShell", "dex", 1, -0.7, [{ word: "Locked." }], 0.9), ov("shockLines", "dex", -1, 0.0, [{ word: "Locked." }])], shake: [{ word: "glitched." }, { word: "Locked." }] as never }],
  /* 23 Leo walks around him, takes the ball, and sets it two inches from his nose */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, lo("gym", "leo", 14, 3.2, 24, { creep: 0.1 }), true], ["took", A([1.0, 1.7, -0.4], [0.2, 1.6, -2.0], 50, { creep: 0.06 })], ["set", A([0.2, 1.6, -0.7], [0.2, 1.62, -2.0], 85, { creep: 0.04 })]],
    actors: [ac("gym", "dex", ["shock"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["smile"], { at: [-1.4, 0, 0.8], walk: { to: [0.2, 0, -1.3], t0: 0.0, t1: 2.4, view: "back" }, snaps: [{ word: "inches", expr: "smile", hold: 1.0 }] }), ac("gym", "kidA", ["shock"], { frozen: true })],
    props: [{ id: "gameBall", variant: "0,3,-9", at: [0, 0, 0], scale: 1, steps: SHOW, ball: [{ kind: "hold", t: 0, who: "dex", which: "hi" } as BallSeg, { ...w("took", 0.1), kind: "flight", from: { who: "dex", up: 0.4 }, to: [0.2, 1.62, -1.78], dur: 0.6, apex: 0.1 } as BallSeg, { ...w("took", 0.7), kind: "rest", at: [0.2, 1.62, -1.78] } as BallSeg] } as unknown as PropS, tint("purple"), { id: "iceLock", at: [0.2, 1.25, -2.2], scale: 1, hover: { who: "dex", side: 1, lift: -0.55 }, steps: SHOW } as unknown as PropS, tmr("dex", "L03:00:00", SHOW, 0.4), ov("smugSparkle", "leo", 1, 0.0, [{ word: "set" }])] }],
  /* 24 time starts again for everyone but Dex */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.6, 1.4, 4.4], [0.0, 1.1, -1.0], 24, { creep: 0.1 })], ["everyone", cu("gym", "park", 8, 3.0, 50, { creep: 0.12 })]],
    actors: [ac("gym", "dex", ["shock"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["smile"], { at: [-1.0, 0, 0.0] }), ac("gym", "kidA", ["shock", "laugh", 1.2]), ac("gym", "kidB", ["shock", "laugh", 1.2]), ac("gym", "park", ["shock"], { gesture: "stop" }), ac("gym", "kidC", ["shock"]), ac("gym", "kidE", ["shock"])],
    props: [GBALL([0.2, 1.62, -1.78]), tmr("dex", "L03:00:00", SHOW, 0.4), ov("shockLines", "park", 1, 0.0, [{ word: "everyone" }])] }],
  /* 25 kids laugh and photograph the floating Dex, eyes crossed on the ball */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.4, 1.3, 3.8], [0.0, 1.2, -1.2], 26, { creep: 0.1 })], ["photos.", A([-1.6, 1.3, 1.0], [0.2, 1.4, -2.2], 40, { creep: 0.08 })], ["crossed", A([0.2, 1.6, -0.8], [0.2, 1.62, -2.0], 85, { creep: 0.04 })]],
    actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand", snaps: [{ word: "crossed", expr: "confused", hold: 1.2 }] }), ac("gym", "kidA", ["laugh"], { gesture: "hold", hold: "phone" }), ac("gym", "kidB", ["laugh"], { gesture: "hold", hold: "phone", snaps: [{ word: "laughed.", expr: "laugh", hold: 0.8 }] }), ac("gym", "kidE", ["laugh"], { at: [1.3, 0, 0.5], gesture: "hold", hold: "phone" }), ac("gym", "tia", ["laugh"], { at: [-0.4, 0, 0.9], gesture: "hold", hold: "phone" }), ac("gym", "leo", ["smile"], { at: [-1.0, 0, 0.2] })],
    props: [GBALL([0.2, 1.62, -1.78]), tmr("dex", "L03:00:00", SHOW, 0.4), ov("smugSparkle", "kidE", 1, 0.0, [{ word: "photos." }]), ov("smugSparkle", "leo", -1, 0.0, [{ word: "Dex" }])] }],
  /* 26 Principal Hale walks in, looks up, and hangs a DO NOT TOUCH sign on Dex's shoe */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.0, 1.5, 6.4], [2.6, 1.2, 2.4], 24, { creep: 0.1 })], ["up,", lo("gym", "dex", 10, 4.2, 24, { creep: 0.1, at: [0.2, 0.0, -2.2] })], ["sign", A([0.6, 0.6, -0.4], [0.2, 0.5, -2.2], 60, { creep: 0.05 })]],
    actors: [ac("gym", "hale", ["stern"], { at: [3.6, 0, 3.0], walk: { to: [0.4, 0, -0.6], t0: 0.0, t1: 2.6, view: "front" }, snaps: [{ word: "sign", expr: "smile", hold: 1.0 }] }), ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "kidA", ["laugh"]), ac("gym", "kidE", ["laugh"])],
    props: [GBALL([0.2, 1.62, -1.78]), tmr("dex", "L03:00:00", SHOW, 0.4), { id: "noTouchTag", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: -1.4 }, steps: [{ word: "sign" }] } as PropS, ov("shockLines", "hale", 1, 0.0, [{ word: "up," }])] }],
  /* 27 Hale: Nobody touch him. Nobody photograph him. Okay. One photo. */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, cu("gym", "hale", -8, 3.0, 50, { creep: 0.12, at: [0.4, 0, -0.6] })], ["photo.", A([1.2, 1.5, 0.8], [0.4, 1.5, -0.6], 70, { creep: 0.05 })]],
    actors: [ac("gym", "hale", ["stern", "smile", 2.8], { at: [0.4, 0, -0.6], keepFace: true, snaps: [{ word: "Nobody", expr: "stern", hold: 0.8 }, { word: "photo.", expr: "smile", hold: 1.0 }] }), ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" })],
    props: [ov("smugSparkle", "hale", 1, 0.0, [{ word: "photo." }]), { id: "noTouchTag", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: -1.4 }, steps: SHOW } as PropS], shake: [{ word: "Nobody" }] as never }],
  /* 28 he hung there through lunch, math and the fire drill */ [
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "through", n: 2 }, cuts: [[null, A([2.4, 1.4, 5.0], [0.0, 3.0, -10.0], 20, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "kidA", ["smile"], { at: [-1.4, 0, 0.4] }), ac("gym", "kidB", ["smile"], { at: [1.6, 0, 0.0] })],
      props: [GBALL([0.2, 1.62, -1.78]), { id: "wallClock", variant: "12:10", at: [0.0, 5.2, -12.9], scale: 4, steps: SHOW } as PropS, tmr("dex", "L02:50:00", SHOW, 0.4)] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "through", n: 3 }, cuts: [[null, A([-1.8, 1.4, 4.2], [-0.8, 1.0, -1.0], 28, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "lee", ["neutral"], { at: [-1.0, 0, 0.2] }), ac("gym", "kidC", ["sad"], { at: [1.2, 0, 1.4] })],
      props: [GBALL([0.2, 1.62, -1.78]), { id: "rollingBoard", variant: "x + 4 = 9", at: [-2.4, 0, -0.2], steps: SHOW } as PropS, tmr("dex", "L01:30:00", SHOW, 0.4), ov("sweatDrop", "kidC", -1, 0.0, SHOW)] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", cuts: [[null, A([2.4, 1.4, 4.0], [0.0, 1.0, -1.4], 24, { creep: 0.1 })], ["fire", A([0.0, 1.8, 3.0], [1.4, 2.8, -12.0], 20, { creep: 0.08 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "park", ["shock"], { at: [-2.2, 0, -0.6], gesture: "pointUp" }), ac("gym", "kidA", ["shock"], { at: [1.4, 0, 0.6] })],
      props: [GBALL([0.2, 1.62, -1.78]), { id: "alarmStrobe", at: [2.5, 3.2, -12.9], scale: 3, steps: SHOW } as PropS, tmr("dex", "L00:55:00", SHOW, 0.4), ov("shockLines", "park", 1, 0.0, [{ word: "fire" }])] }],
  /* 29 the closer: Dex unfreezes at three; it's 2:59 and I'm already running */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.4, 1.4, 4.0], [0.0, 1.0, -1.4], 24, { creep: 0.1 })], ["2:59,", A([0.0, 3.8, -8.0], [0.0, 5.0, -12.9], 50, { creep: 0.05 })], ["running.", lo("gym", "leo", 12, 3.2, 24, { creep: 0.1 })]],
    actors: [ac("gym", "dex", ["confused", "angry", 2.6], { frozen: [{ to: 3.4 }], airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["nervous"], { at: [-1.0, 0, 0.8], walk: { to: [-3.6, 0, 5.6], t0: 3.2, t1: 5.8, mode: "run", view: "front" }, snaps: [{ word: "unfreezes", expr: "scared", hold: 1.0 }, { word: "running.", expr: "grin", hold: 1.0 }] })],
    props: [GBALL([0.2, 1.62, -1.78]), { id: "wallClock", variant: "2:59>3:00", at: [0.0, 5.2, -12.9], scale: 4, steps: [{ t: -1 }, { word: "running." }] } as PropS, tmr("dex", "L00:00:03>L00:00:02>L00:00:01", [{ t: 0.1 }, { word: "2:59," }, { word: "I'm" }], 0.4), ov("iceShell", "dex", 1, -0.7, SHOW, 0.9), ov("freezeCrack", "dex", 1, -0.7, [{ word: "2:59," }], 0.9), ov("sweatDrop", "leo", -1, 0.1, [{ word: "unfreezes" }])], shot: { hold: 1.2 } }],
];
const SETLIGHT: Record<string, string> = { gym: "e4Gym", class: "e4Classroom", cafe: "e4Cafe", hall: "e4Hallway", lib: "e4Library" };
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
    const last = j === segs.length - 1, say = { text: slice, who: w0 } as Line;
    return { set: SETLIGHT[sg.sc], light: sg.light ?? "interior", ambience: sg.amb, camera: sg.cuts[0][1], ...beatsOf(sg.cuts), say, hold: last ? 0.05 : 0,
      props: sg.props ?? [], actors: sg.actors, ...(mine.length ? { sfx: mine } : {}), ...(sg.shake ? { shake: sg.shake } : {}), ...(sg.shot ?? {}), note: `${w0}: ${slice}` } as Storyboard["shots"][number];
  });
});

export const TIME_FREEZE_1: Storyboard = {
  id: "time-freeze-1", title: "The Time-Freeze Paradox",
  cast: { leo: "leoHoodie", dex: "dex", dexG: "dex", mia: "kidE", miaS: "kidE", tom: "kidB", tia: "kidC", park: "coach", lee: "mrsLee", hale: "hale", kidA: "kidA", kidB: "kidD", kidC: "kidF", kidE: "kidE", kidF: "kidC", sam: "kidA" },
  voice: "leo", voices: { leo: "leo", dex: "e4Rival", dexG: "e4Rival", hale: "kdCoach" }, narration: "continuous",
  captionStyle: "viral", captionKeys: ["freeze", "frozen", "time", "Dex", "Locked", "hours", "glitched", "ten", "seconds", "one", "unfreezes", "running", "poster", "Nobody"],
  // Morning Mood (-14 LUFS, scored + no-music dual export); ONE hard silence: the score is cut dead from 108.43 s (1.0 s before the double-freeze bass drop on "glitched.") and stays out through the drop and the ice-lock until Leo walks ("walked")
  music: { file: "morning-mood", gain: 0, cuts: [{ at: 108.43, resume: { word: "walked" } }] },
  crowdSfx: true, wordSfxMap: { lie: null, six: null, seven: null, hit: null },
  engine: 4, engine45: true, motionBlur: true, controlledBlur: true,
  springWords: ["freeze", "Dex", "Locked", "glitched", "Watch", "Nobody", "unfreezes", "running"],
  blurIn: { dur: 0.45, px: 14 },
  glitch: [{ word: "Dex", n: nth(6, "Dex") }, { word: "library," }, { word: "freeze.", n: 1 }, { word: "glitched." }],
  clarity: {
    premise: "In a world where everyone can freeze time for ten seconds a day, Dex abuses his freeze on Leo until Leo finds that a double freeze locks a frozen person for three hours, baits Dex into freezing, freezes time himself inside it, and leaves Dex locked in mid-air.",
    facts: [
      { fact: "everyone can freeze time for ten seconds a day", said: "everyone can freeze time for ten seconds a day" },
      { fact: "when you freeze, the world stops and only you can move", said: "Hit your freeze, and the whole world stops" },
      { fact: "Dex abuses his freeze on Leo every day", said: "Dex spent his ten seconds on me" },
      { fact: "a double freeze locks someone for three hours", said: "A double freeze locks them in place for three hours" },
      { fact: "Leo needs Dex to freeze first, then freeze back", said: "All I needed was for Dex to freeze first" },
      { fact: "a freeze starts when you decide, so Leo can freeze while frozen", said: "a freeze starts when you decide, not when you move" },
      { fact: "Leo's freeze inside Dex's locks him", said: "A freeze inside his freeze" },
      { fact: "Dex is locked for three hours", said: "Locked. Three hours" },
      { fact: "when it ends", said: "Dex unfreezes at three o'clock" },
    ],
  },
  shots: shotsOf(),
};

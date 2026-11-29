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
  /* 18 */ ["narrator", "He leapt, the ball cocked back, aimed at my face. And he activated his freeze.", [["leapt,", 1, "whoosh_short", -4, 0], ["freeze.", 1, "el_glitch_cut", -2, -0.05], ["freeze.", 1, "el_freeze_whoosh", 0, -0.05], ["freeze.", 1, "el_ice_crack", -2, 0]]],
  /* 19 */ ["narrator", "The whole gym went still and blue. Ten seconds. Everyone frozen, even me. You can't move inside someone else's freeze—but you can still trigger your own.", [["still", 1, "el_ice_tinkle", -8, 0]]],
  /* 20 */ ["narrator", "Nine. Eight. Seven. I stayed a statue.", [["Nine.", 1, "el_timer_tick", -6, 0], ["Eight.", 1, "el_timer_tick", -6, 0], ["Seven.", 1, "el_timer_tick", -6, 0]]],
  /* 21 */ ["narrator", "At one second left, I froze time myself. A freeze inside his freeze.", [["one", 1, "el_timer_urgent", -4, 0], ["froze", 1, "el_will_pulse", -2, -0.05], ["inside", 1, "el_double_freeze", -2, 0]]],
  /* 22 */ ["narrator", "Dex's timer glitched. Locked. Three hours.", [["glitched.", 1, "el_glitch_cut", -2, -0.05], ["glitched.", 1, "el_ice_lock", 0, -0.05], ["glitched.", 1, "el_bass_drop", -2, -0.05]]],
  /* 23 */ ["narrator", "I walked around him, took the ball from his hand, and set it two inches from his nose.", [["took", 1, "whoosh_short", -8, 0], ["set", 1, "el_ice_tinkle", -8, 0]]],
  /* 24 */ ["narrator", "Then time started again. For everyone but Dex.", [["started", 1, "el_unfreeze_pop", -2, -0.05]]],
  /* 25 */ ["narrator", "Kids laughed. Kids took photos. Dex hung in the air, eyes crossed on the ball.", [["laughed.", 1, "el_gym_cheer", -10, 0], ["photos.", 1, "viral_camera_flash", -8, 0.0], ["photos.", 1, "viral_camera_flash", -10, 0.3]]],
  /* 26 */ ["narrator", "Principal Hale walked in, looked up, and hung a sign on his shoe: Do not touch.", [["walked", 1, "el_door_bang", -8, 0], ["sign", 1, "whoosh_short", -8, 0]]],
  /* 27 */ ["hale", "Nobody touch him. Nobody photograph him. Okay... maybe one photo.", [["photo.", 1, "viral_camera_flash", -4, 0]]],
  /* 28 */ ["narrator", "He hung there through lunch, through math, and through the fire drill.", [["fire", 1, "el_alarm", -10, 0]]],
  /* 29 */ ["narrator", "Dex unfreezes at three o'clock. It's 2:59, and I'm already running.", [["unfreezes", 1, "el_ice_tinkle", -6, 0], ["running.", 1, "whoosh_short", -4, 0]]],
];

// ---- where everyone stands, per scene: [x, floor y (or surface top), z]
const POS: Record<string, Record<string, V>> = {
  gym: { dex: [0.2, 1.25, -2.2], dexG: [0.2, 0, -2.2], leo: [-1.4, 0, 0.0], park: [0.9, 0, -1.6], tia: [0.2, 0, -4.2], kidA: [-2.3, 0, -1.2], kidB: [2.5, 0, -3.0], kidC: [-1.5, 0, -3.2], kidE: [1.9, 0, -1.4], kidF: [-2.8, 0, -2.6], sam: [2.8, 0, -2.8], hale: [4.0, 0, 3.2], lee: [-3.0, 0, -0.8] },
  class: { mia: [0, 0.51, 1.1], miaS: [-1.0, 0, -2.5], lee: [-1.5, 0, -2.0], kidA: [-0.9, 0, -1.2], kidB: [0.9, 0, 0.2], kidC: [-0.9, 0, 1.5], kidE: [0.9, 0, 2.2], leo: [-1.0, 0, 0.2], dex: [-1.2, 0, -1.6] },
  cafe: { tom: [-2.0, 0, -2.4], leo: [-0.4, 0, 0.05], dex: [1.4, 0, 0.0], kidA: [-2.0, 0, -3.4], kidB: [-2.0, 0, -4.6], kidC: [-2.0, 0, -4.0], kidE: [1.7, 0, 0.9] },
  hall: { leo: [0.5, 0, 0.5], dex: [-0.6, 0, -1.6], kidA: [-1.5, 0, -3.0], kidB: [1.5, 0, -3.4], kidE: [1.45, 0, -1.9] },
  lib: { leo: [0.0, 0, 1.6] },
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
type Ex = { keepFace?: boolean; sideMode?: "plank" | "hang" | "kneel"; flip?: boolean; at?: V; play?: PlayMove[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string; frozen?: boolean | { from?: number; to?: number }[]; airborne?: boolean; snaps?: NonNullable<Storyboard["shots"][number]["actors"][number]["snaps"]>; talk?: [number, number][] };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: "camera" as const, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.frozen !== undefined ? { frozen: ex.frozen } : {}), ...(ex.airborne ? { airborne: true } : {}), ...(ex.snaps ? { snaps: ex.snaps } : {}), ...(ex.talk ? { talk: ex.talk } : {}), ...(ex.sideMode ? { sideMode: ex.sideMode } : {}) };
};
type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
type Seg = { sc: string; amb: Amb; light?: Light; until?: { word: string; n?: number }; cuts: Cut[]; actors: ReturnType<typeof ac>[]; props?: PropS[]; shake?: (number | { word: string; n?: number })[]; shot?: Partial<Storyboard["shots"][number]> };
type Amb = "elb_gym_crowd" | "elb_classroom" | "elb_cafe" | "elb_school_hall" | "elb_library" | "elb_freeze_void";
type Light = "day" | "night" | "interior";
const w = (word: string, dt = 0, n = 1): When2 => ({ word, n, dt });
const SHOW = [{ t: -1 }];
/** the basketball hangs 2 in in front of Dex's nose (Dex frozen at y 1.25: crown 2.53, nose about 2.3) */
const NOSE: V = [0.2, 2.3, -1.95];
type St = ({ t: number } | { word: string; n?: number })[];
/** a Lane 4 overlay hovered on an actor: id, who, side, lift, steps, scale */
const COMIC = ["angerVein", "sweatDrop", "shockLines", "smugSparkle", "dripping"];
const ov = (id: string, who: string, side: 1 | -1, lift: number, steps: St = SHOW, scale = 0.75): PropS => ({ id, at: [0, 0, 0] as V, scale, hover: { who, side, lift: COMIC.includes(id) ? 0 : lift, ...(COMIC.includes(id) ? { part: "head" as const } : {}) }, steps }) as PropS;
const tmr = (who: string, variant: string, steps: St, lift = 0.28): PropS => ({ id: "freezeTimer", variant, at: [0, 0, 0] as V, scale: 1, hover: { who, side: 1 as const, lift }, steps }) as PropS;
const ice = (who: string, steps: St = SHOW, lift = -0.68) => ov("iceShell", who, 1, lift, steps, 0.8);
const tint = (variant: string, steps: St = SHOW): PropS => ({ id: "freezeTint", variant, at: [0, 0, 0] as V, scale: 1, steps }) as PropS;
/** nth global occurrence of a word (for the glitch anchors) */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'—-]/g, "");
const nth = (line: number, word: string, k = 1) => { let c = 0; for (let i = 0; i < line - 1; i++) c += S[i][1].split(/\s+/).filter((t) => norm(t) === norm(word)).length; return c + k; };

// ================================ the shot list: one entry per spoken line; a line that changes place is split on a word ================================
const GBALL = (rest?: V): PropS => ({ id: "gameBall", variant: "0,3,-9", at: [0, 0, 0] as V, scale: 1, steps: SHOW, ball: rest ? [{ kind: "rest", t: 0, at: rest } as BallSeg] : [{ kind: "hold", t: 0, who: "dex", which: "hi" } as BallSeg] }) as unknown as PropS;
const SEGS: Seg[][] = [
  /* 1 THE HOOK: Dex frozen in mid-air under a red LOCKED timer, the ball 2 in from his nose, kids (behind and beside him) laugh and photograph him */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([0.6, 1.2, 3.4], [0.2, 2.0, -2.2], 24, { creep: 0.1 })], ["freeze", A([-1.4, 1.2, 1.8], [0.2, 1.7, -2.2], 30, { creep: 0.1 })], ["everyone", A([2.6, 1.3, 4.6], [-0.3, 1.0, -1.0], 24, { creep: 0.1 })], ["bully", A([1.6, 2.4, -0.6], [0.2, 2.3, -2.1], 36, { creep: 0.05 })], ["mid-air", A([1.8, 2.6, 1.2], [0.2, 2.3, -2.1], 36, { creep: 0.06 })], ["hours?", A([0.2, 3.0, 1.4], [0.2, 2.7, -2.2], 40, { creep: 0.05 })]],
    actors: [ac("gym", "dex", ["shock"], { frozen: true, airborne: true, gesture: "raiseHand", keys: [{ t: 0, expr: "shock", gesture: "raiseHand", tilt: -8 }] }), ac("gym", "kidA", ["laugh"], { gesture: "hold", hold: "phone" }), ac("gym", "kidB", ["laugh"]), ac("gym", "kidC", ["excited"]), ac("gym", "kidE", ["laugh"], { gesture: "hold", hold: "phone", snaps: [{ word: "bully", expr: "laugh", hold: 0.8 }] }), ac("gym", "tia", ["laugh"]), ac("gym", "leo", ["thinking"])],
    props: [GBALL(NOSE), { id: "freezeTimer", variant: "L03:00:00", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: 0.45 }, steps: [{ t: -1 }] } as PropS, ice("dex", SHOW, -0.7), ov("shockLines", "dex", -1, 0.0, [{ t: 0.3 }])] }],
  /* 2 the rule: Mia presses her freeze in class (the room goes blue and still); Tom then walks the cafeteria aisle among the frozen lunch line ("only you can move"), so the third room opens by 0:21 */ [
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "Ten" }, cuts: [[null, A([1.2, 1.3, -1.6], [0.0, 0.9, 1.1], 30, { creep: 0.1 })], ["world", A([1.6, 1.4, 2.3], [0.0, 1.2, -1.0], 24, { creep: 0.05 })]],
      actors: [ac("class", "mia", ["determined"], { mode: "sit", gesture: "hang", snaps: [{ word: "freeze,", expr: "determined", hold: 0.6 }] }), ac("class", "lee", ["neutral"], { frozen: [{ from: 1.0 }] }), ac("class", "kidA", ["neutral"], { frozen: [{ from: 1.0 }] }), ac("class", "kidB", ["neutral"], { frozen: [{ from: 1.0 }] })],
      props: [tint("blue", [{ word: "stops." }]), ov("wristPulse", "mia", 1, -0.5, [{ word: "freeze," }, { word: "world" }]), tmr("mia", "F0:10", [{ word: "freeze," }], 0.2), ice("lee", [{ word: "stops." }]), ice("kidB", [{ word: "stops." }])] },
    { sc: "cafe", amb: "elb_freeze_void", light: "interior", cuts: [[null, A([0.4, 1.4, 0.4], [-1.8, 1.0, -2.6], 26, { creep: 0.1 })], ["only", cu("cafe", "tom", 14, 2.6, 50, { creep: 0.1, at: [-2.0, 0, -1.4] })]],
      actors: [ac("cafe", "tom", ["determined"], { at: [-2.0, 0, -1.4], gesture: "hang", snaps: [{ word: "only", expr: "grin", hold: 0.8 }] }), ac("cafe", "kidA", ["neutral"], { frozen: true }), ac("cafe", "kidC", ["neutral"], { frozen: true }), ac("cafe", "kidB", ["neutral"], { frozen: true })],
      props: [tint("blue"), tmr("tom", "F0:10>F0:05", [{ t: 0.1 }, { word: "move." }], 0.25), ice("kidA", SHOW), ice("kidC", SHOW), ice("kidB", SHOW)] }],
  /* 3 Mia peeks at the answer key on Mrs. Lee's desk; then a TOP-DOWN ceiling shot: the test papers and Mia's timer ticking 10 > 7 */ [
    { sc: "class", amb: "elb_freeze_void", light: "interior", until: { word: "Her" }, cuts: [[null, A([1.2, 1.4, -0.4], [-1.3, 1.0, -2.9], 28, { creep: 0.1 })], ["peek", A([0.2, 1.6, -1.2], [-1.4, 0.9, -3.0], 40, { creep: 0.05 })], ["Three", cu("class", "miaS", 12, 2.8, 50, { creep: 0.12 })]],
      actors: [ac("class", "miaS", ["determined", "nervous", 1.6], { snaps: [{ word: "Three", expr: "nervous", hold: 0.7 }] }), ac("class", "lee", ["neutral"], { frozen: true, gesture: "hips" }), ac("class", "kidA", ["neutral"], { frozen: true })],
      props: [tint("blue"), { id: "answerSheet", at: [-1.5, 0.78, -3.2], steps: SHOW } as PropS, tmr("miaS", "F0:10", SHOW, 0.25), ov("sweatDrop", "miaS", -1, 0.0, [{ word: "Three" }]), ice("lee", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", cuts: [[null, A([0.3, 2.85, 0.1], [0.0, 0.8, 1.0], 19, { creep: 0.04 })]],
      actors: [ac("class", "mia", ["scared", "smile", 1.0], { mode: "sit", snaps: [{ word: "seven.", expr: "smile", hold: 0.8 }] }), ac("class", "lee", ["suspicious"], { gesture: "hips" })],
      props: [{ id: "answerSheet", at: [0.25, 0.77, 0.5], steps: SHOW } as PropS, { id: "answerSheet", at: [-0.25, 0.77, 0.4], steps: SHOW } as PropS, tmr("mia", "F0:10>F0:09>F0:08>F0:07", [{ t: -1 }, { word: "timer" }, { word: "dropped" }, { word: "seven." }], 0.3)] }],
  /* 4 Tom freezes time in the cafeteria and grabs the last burger (staged so the counter, the burger and Tom's hand are all in clear view) */ [
    { sc: "cafe", amb: "elb_freeze_void", light: "interior", until: { word: "blink," }, cuts: [[null, A([-0.5, 1.45, -0.4], [-2.5, 1.0, -2.5], 28, { creep: 0.1 })], ["burger.", A([-1.2, 1.3, -1.0], [-2.75, 1.0, -2.4], 55, { creep: 0.06 })]],
      actors: [ac("cafe", "tom", ["grin"], { gesture: "hang" }), ac("cafe", "kidA", ["neutral"], { frozen: true }), ac("cafe", "kidC", ["neutral"], { frozen: true })],
      props: [tint("blue"), { id: "burgerPlate", at: [-2.75, 0.97, -2.4], steps: SHOW } as PropS, tmr("tom", "F0:10", [{ t: -1 }], 0.25), ice("kidA", SHOW), ice("kidC", SHOW)] },
    { sc: "cafe", amb: "elb_cafe", light: "interior", cuts: [[null, cu("cafe", "tom", 25, 2.8, 50, { creep: 0.12 })], ["hand.", A([-1.1, 1.55, -1.0], [-2.0, 1.4, -2.4], 50, { creep: 0.05 })]],
      actors: [ac("cafe", "tom", ["grin"], { gesture: "hold", hold: "burger", snaps: [{ word: "hand.", expr: "grin", hold: 0.8 }] }), ac("cafe", "kidA", ["confused"]), ac("cafe", "kidC", ["confused"])],
      props: [ov("smugSparkle", "tom", 1, 0.0, [{ word: "hand." }])] }],
  /* 5 Everybody cheats a little; nobody cheats like DEX: the camera finds Dex in the cafeteria */ [{ sc: "cafe", amb: "elb_cafe", light: "interior",
    cuts: [[null, A([2.8, 1.4, 3.2], [0.5, 1.1, -0.2], 26, { creep: 0.1 })], ["Dex.", cu("cafe", "dex", -10, 2.8, 50, { creep: 0.12 })]],
    actors: [ac("cafe", "dex", ["grin"], { gesture: "crossArms", snaps: [{ word: "Dex.", expr: "grin", hold: 1.0 }] }), ac("cafe", "leo", ["thinking", "suspicious", 3.0])], props: [ov("smugSparkle", "dex", 1, 0.0, [{ word: "Dex." }])] }],
  /* 6 Dex spent his ten seconds on me (glitch cut #1) */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([0.3, 0.5, 3.2], [-0.5, 1.4, -1.5], 24, { creep: 0.12 })], ["Every.", cu("hall", "leo", -8, 3.0, 50, { creep: 0.1 })]],
    actors: [ac("hall", "dex", ["grin"], { gesture: "point", snaps: [{ word: "Dex", expr: "grin", hold: 0.9 }] }), ac("hall", "leo", ["nervous"], { at: [0.8, 0, 0.3] })], props: [tmr("dex", "F0:10", [{ t: 0.2 }]), ov("sweatDrop", "leo", -1, 0.0, [{ word: "Every." }])] }],
  /* 7 Monday: the freeze, the laces tied, then THREE beats: unfroze > took a step > tripped and dropped to the floor (Leo always fully in frame) */ [
    { sc: "hall", amb: "elb_freeze_void", light: "interior", until: { word: "I" }, cuts: [[null, A([1.8, 1.5, 3.2], [0.2, 0.9, -0.3], 26, { creep: 0.1 })], ["tied", A([0.3, 0.45, 0.7], [0.5, 0.15, -0.5], 60, { creep: 0.05 })]],
      actors: [ac("hall", "leo", ["neutral"], { at: [0.5, 0, -0.5], frozen: true }), ac("hall", "dex", ["grin"], { at: [-0.3, 0, 0.5], gesture: "hang", snaps: [{ word: "froze", expr: "grin", hold: 0.8 }] })],
      props: [tint("blue"), { id: "laceKnot", at: [0, 0, 0], scale: 1, hover: { who: "leo", side: 1, lift: -1.3 }, steps: [{ word: "tied" }] } as PropS, ice("leo", SHOW)] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "face" }, cuts: [[null, A([1.8, 1.4, 3.6], [0.7, 0.8, -0.5], 26, { creep: 0.08 })]],
      actors: [ac("hall", "leo", ["neutral", "shock", 1.2], { at: [0.5, 0, -0.5], play: [{ ...w("stood", 0.0), kind: "step", dir: 1, go: [0.3, -0.1] }, { ...w("went", -0.2), kind: "bow", dir: 1 }], snaps: [{ word: "stood", expr: "shock", hold: 0.8 }] })],
      props: [{ id: "laceKnot", at: [0, 0, 0], scale: 1, hover: { who: "leo", side: 1, lift: -1.3 }, steps: SHOW } as PropS] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, A([2.0, 1.3, 3.4], [1.1, 0.5, -0.8], 26, { creep: 0.08 })], ["lockers.", A([2.0, 1.2, 2.2], [1.4, 0.7, -0.9], 30, { creep: 0.06 })]],
      actors: [ac("hall", "leo", ["shock", "pained", 1.6], { at: [1.2, 0, -0.9], sideMode: "kneel", slump: 0.8 })],
      props: [{ id: "laceKnot", at: [0, 0, 0], scale: 1, hover: { who: "leo", side: 1, lift: -1.0 }, steps: SHOW } as PropS, ov("angerVein", "leo", 1, 0.0, [{ word: "lockers." }])], shake: [{ word: "face" }] as never }],
  /* 8 Tuesday: Dex swaps the sandwich in Leo's lunch bag for a sweaty gym shoe (the bag zoomed, the swap shown) */ [
    { sc: "class", amb: "elb_freeze_void", light: "interior", until: { word: "swapped" }, cuts: [[null, A([-0.3, 1.5, 0.4], [-1.6, 0.9, -1.1], 32, { creep: 0.1 })]],
      actors: [ac("class", "dex", ["grin"], { at: [-1.2, 0, -1.6], gesture: "hold", hold: "sandwich" }), ac("class", "leo", ["neutral"], { at: [-0.7, 0, 0.3], frozen: true })],
      props: [tint("blue"), { id: "lunchBag", variant: "sandwich>shoe", at: [-1.8, 0.77, -1.0], scale: 1.2, steps: [{ t: -1 }] } as PropS, ice("leo", SHOW)] },
    { sc: "class", amb: "elb_classroom", light: "interior", cuts: [[null, A([-1.1, 1.2, -0.1], [-1.8, 1.0, -1.0], 55, { creep: 0.06 })], ["sweaty", A([-0.8, 1.3, 0.3], [-1.8, 1.0, -1.0], 45, { creep: 0.04 })], ["shoe.", cu("class", "leo", 8, 2.8, 50, { creep: 0.12, at: [-0.7, 0, 0.3] })]],
      actors: [ac("class", "dex", ["grin"], { at: [-1.2, 0, -1.6], gesture: "hold", hold: "sandwich" }), ac("class", "leo", ["shock", "disgusted", 2.4], { at: [-0.7, 0, 0.3], frozen: [{ to: 2.2 }], snaps: [{ word: "shoe.", expr: "disgusted", hold: 1.0 }] })],
      props: [{ id: "lunchBag", variant: "sandwich>shoe", at: [-1.8, 0.77, -1.0], scale: 1.2, steps: [{ t: -1 }, { word: "swapped" }] } as PropS, ov("shockLines", "leo", -1, 0.0, [{ word: "shoe." }])] }],
  /* 9 Dex: Enjoy your lunch, Leo */ [{ sc: "class", amb: "elb_classroom", light: "interior",
    cuts: [[null, cu("class", "dex", 10, 2.8, 70, { creep: 0.14, at: [-1.2, 0, -1.6] })]],
    actors: [ac("class", "dex", ["smile"], { at: [-1.2, 0, -1.6], keepFace: true, snaps: [{ word: "lunch,", expr: "smile", hold: 0.9 }] })], props: [ov("smugSparkle", "dex", 1, 0.0, [{ word: "lunch," }])] }],
  /* 10 Wednesday: Dex pours a whole water bottle from ABOVE Leo's head; Leo ends up drenched and dripping */ [
    { sc: "hall", amb: "elb_freeze_void", light: "interior", until: { word: "Then" }, cuts: [[null, A([1.8, 1.5, 2.8], [0.45, 1.3, -0.2], 28, { creep: 0.1 })], ["emptied", A([1.6, 2.1, 2.6], [0.4, 1.6, -0.3], 30, { creep: 0.05 })]],
      actors: [ac("hall", "leo", ["neutral"], { at: [0.3, 0, -0.3], frozen: true }), ac("hall", "dex", ["grin"], { at: [0.75, 0, -0.45], gesture: "raiseHand", snaps: [{ word: "emptied", expr: "grin", hold: 0.9 }] })],
      props: [tint("blue"), ice("leo", SHOW), { id: "waterBottle", at: [0.4, 2.05, -0.3], scale: 1.4, steps: [{ t: -1 }, { word: "emptied" }] } as PropS, { id: "waterPour", at: [0.3, 1.5, -0.3], steps: [{ t: -1 }] } as PropS] },
    { sc: "hall", amb: "elb_school_hall", light: "interior", until: { word: "laughed." }, cuts: [[null, A([1.5, 1.4, 2.8], [0.4, 1.2, -0.3], 28, { creep: 0.1 })], ["unfroze", A([1.2, 2.0, 1.6], [0.35, 1.2, -0.3], 36, { creep: 0.06 })]],
      actors: [ac("hall", "leo", ["shock"], { at: [0.3, 0, -0.3], gesture: "coverMouth" }), ac("hall", "dex", ["laugh"], { at: [0.75, 0, -0.45], gesture: "hips" })],
      props: [{ id: "waterBottle", at: [0.4, 2.05, -0.3], scale: 1.4, steps: [{ t: -1 }, { t: -1 }] } as PropS, { id: "waterPour", at: [0.3, 1.5, -0.3], steps: [{ t: -1 }, { t: 0.05 }] } as PropS, ov("dripping", "leo", 1, 0.0, [{ t: 0.8 }])], shake: [{ word: "unfroze" }] as never },
    { sc: "hall", amb: "elb_school_hall", light: "interior", cuts: [[null, cu("hall", "leo", 8, 3.2, 50, { creep: 0.12, at: [0.3, 0, -0.3] })]],
      actors: [ac("hall", "leo", ["angry"], { at: [0.3, 0, -0.3], gesture: "fists", slump: 0.5, keepFace: true, snaps: [{ word: "laughed.", expr: "angry", hold: 0.9 }] }), ac("hall", "dex", ["laugh"], { at: [1.0, 0, -0.4], gesture: "hips" })], props: [ov("dripping", "leo", 1, 0.0, SHOW), ov("angerVein", "leo", -1, 0.0, [{ t: 0.3 }])] }],
  /* 11 I was done being a puddle: a plan */ [{ sc: "hall", amb: "elb_school_hall", light: "interior",
    cuts: [[null, A([1.6, 1.3, 2.8], [0.3, 1.0, -0.1], 30, { creep: 0.1 })], ["freeze", cu("hall", "leo", 10, 2.8, 70, { creep: 0.12, at: [0.3, 0, -0.3] })]],
    actors: [ac("hall", "leo", ["sad", "determined", 2.2], { at: [0.3, 0, -0.3], slump: 0.4, snaps: [{ word: "freeze", expr: "determined", hold: 0.9 }] })], props: [ov("dripping", "leo", 1, 0.0, SHOW), ov("wristPulse", "leo", 1, -0.5, [{ word: "freeze" }])] }],
  /* 12 the library: Leo walks the aisle BETWEEN the tables to a warning poster (glitch cut #2 on "library,") */ [
    { sc: "lib", amb: "elb_library", light: "interior", until: { word: "found" }, cuts: [[null, A([2.2, 1.5, 3.0], [0.0, 1.1, -1.0], 24, { creep: 0.1 })]],
      actors: [ac("lib", "leo", ["nervous"], { at: [0.0, 0, 2.6], walk: { to: [0.0, 0, -1.6], t0: 0.1, t1: 2.0, view: "back" } })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS] },
    { sc: "lib", amb: "elb_library", light: "interior", cuts: [[null, A([0.9, 1.5, 0.8], [0.0, 1.7, -4.0], 32, { creep: 0.1 })], ["poster", A([0.2, 1.8, -1.2], [0.0, 1.85, -4.15], 40, { creep: 0.04 })]],
      actors: [ac("lib", "leo", ["thinking", "shock", 1.6], { at: [0.0, 0, -1.6], gesture: "hang" })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS] }],
  /* 13 the poster, pulled back so the whole sentence sits inside its border */ [{ sc: "lib", amb: "elb_library", light: "interior",
    cuts: [[null, A([0.1, 1.9, -1.4], [0.0, 1.9, -4.15], 38, { creep: 0.03 })], ["double", A([0.1, 1.9, -1.1], [0.0, 1.7, -4.15], 42, { creep: 0.03 })], ["locks", A([0.1, 1.85, -1.8], [0.0, 1.8, -4.15], 42, { creep: 0.03 })], ["in", A([0.5, 1.5, 0.4], [0.0, 1.6, -3.0], 32, { creep: 0.05 })]],
    actors: [ac("lib", "leo", ["shock"], { at: [0.0, 0, -1.6], gesture: "hang", snaps: [{ word: "locks", expr: "shock", hold: 0.9 }] })], props: [{ id: "warningPoster", at: [0, 1.9, -4.15], steps: SHOW } as PropS, ov("shockLines", "leo", 1, 0.0, [{ word: "locks" }])] }],
  /* 14 the plan: lightbulb */ [{ sc: "lib", amb: "elb_library", light: "interior",
    cuts: [[null, cu("lib", "leo", -8, 2.8, 50, { creep: 0.12, at: [0.0, 0, -1.6] })], ["first.", A([0.9, 1.3, 0.9], [0.0, 1.0, -1.6], 36, { creep: 0.05 })]],
    actors: [ac("lib", "leo", ["thinking", "excited", 1.4], { at: [0.0, 0, -1.6], gesture: "pointUp", snaps: [{ word: "Three", expr: "excited", hold: 0.9 }] })], props: [ov("shockLines", "leo", 1, 0.0, [{ word: "Three" }]), ov("wristPulse", "leo", 1, -0.55, [{ word: "first." }])] }],
  /* 15 gym class: Mr. Park hands basketballs to a line of kids (Park in shot) */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([0.6, 1.5, 3.2], [0.4, 1.1, -1.2], 28, { creep: 0.1 })], ["aims", cu("gym", "dexG", 6, 3.0, 50, { creep: 0.12, at: [1.7, 0, -0.6] })]],
    actors: [ac("gym", "park", ["stern"], { gesture: "offer" }), ac("gym", "kidA", ["smile"], { at: [-0.1, 0, -0.9], gesture: "hold", hold: "basketball" }), ac("gym", "kidB", ["smile"], { at: [-1.2, 0, -0.7] }), ac("gym", "dexG", ["grin"], { at: [1.7, 0, -0.6], gesture: "hold", hold: "basketball", snaps: [{ word: "aims", expr: "grin", hold: 0.9 }] }), ac("gym", "leo", ["nervous"], { at: [-1.9, 0, 0.1] })], props: [] }],
  /* 16 Leo: Bet you can't even hit me */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, lo("gym", "leo", 8, 2.8, 28, { creep: 0.1 })]],
    actors: [ac("gym", "leo", ["smile"], { gesture: "spread", keepFace: true, snaps: [{ word: "hit", expr: "grin", hold: 0.9 }] }), ac("gym", "dexG", ["angry"], { at: [1.9, 0, -1.0] })], props: [ov("smugSparkle", "leo", 1, 0.0, [{ word: "hit" }])] }],
  /* 17 Dex: Watch me */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, cu("gym", "dexG", 0, 2.8, 70, { creep: 0.14 })]],
    actors: [ac("gym", "dexG", ["angry"], { keepFace: true, gesture: "fists", snaps: [{ word: "Watch", expr: "angry", hold: 0.9 }] })], props: [ov("angerVein", "dexG", 1, 0.0, [{ word: "Watch" }])], shake: [{ word: "Watch" }] as never }],
  /* 18 he leaps, the ball cocked back, and ACTIVATES his freeze mid-air (glitch cut #3 on "freeze."); the frost ring ripples over the gym */ [
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "And" }, cuts: [[null, A([2.0, 1.6, 5.4], [0.2, 1.5, -2.2], 22, { creep: 0.1 })], ["leapt,", A([2.4, 1.7, 4.4], [0.2, 1.8, -2.2], 24, { creep: 0.08 })], ["face.", A([1.2, 1.8, 1.6], [0.2, 2.0, -2.2], 32, { creep: 0.06 })]],
      actors: [ac("gym", "dex", ["angry"], { at: [0.2, 0.0, -2.2], gesture: "raiseHand", play: [{ ...w("leapt,", -0.2), kind: "pullup", rise: 1.2, dir: 1 }], snaps: [{ word: "leapt,", expr: "angry", hold: 0.9 }] }), ac("gym", "leo", ["nervous"]), ac("gym", "kidA", ["shock"]), ac("gym", "kidB", ["shock"])],
      props: [GBALL(), ov("angerVein", "dex", 1, 0.0, SHOW)] },
    { sc: "gym", amb: "elb_freeze_void", light: "interior", cuts: [[null, A([0.9, 1.9, 2.6], [0.2, 2.1, -2.2], 30, { creep: 0.06 })], ["freeze.", A([2.6, 1.6, 4.8], [0.0, 1.4, -1.2], 22, { creep: 0.08 })]],
      actors: [ac("gym", "dex", ["angry"], { frozen: [{ from: 0.5 }], airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["shock"], { frozen: [{ from: 0.6 }] }), ac("gym", "kidA", ["shock"], { frozen: [{ from: 0.6 }] }), ac("gym", "kidB", ["shock"], { frozen: [{ from: 0.6 }] })],
      props: [GBALL(), { id: "frostRing", variant: "blue", at: [0.2, 0, -2.2], steps: [{ word: "freeze." }] } as PropS, tint("blue", [{ word: "freeze." }]), tmr("dex", "F0:10", [{ word: "freeze." }], 0.45), ov("sweatDrop", "leo", -1, 0.0, [{ word: "freeze." }])] }],
  /* 19 the whole gym still and blue; you can't move inside someone else's freeze, but you can still trigger your own */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([2.4, 5.2, 3.6], [0.0, 0.6, -1.4], 22, { creep: 0.08 })], ["even", cu("gym", "leo", 6, 3.0, 70, { creep: 0.12 })], ["trigger", A([-1.2, 1.5, 0.6], [0.2, 2.0, -2.2], 36, { creep: 0.08 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined"], { frozen: true, snaps: [{ word: "trigger", expr: "determined", hold: 1.0, look: [1.2, 0] }] }), ac("gym", "kidA", ["shock"], { frozen: true }), ac("gym", "kidB", ["shock"], { frozen: true }), ac("gym", "park", ["shock"], { at: [3.2, 0, -0.8], frozen: true }), ac("gym", "kidC", ["shock"], { at: [-1.7, 0, 1.2], frozen: true })],
    props: [GBALL(), tint("blue"), tmr("dex", "F0:10", [{ t: -1 }], 0.45), ice("kidA", SHOW), ice("leo", SHOW), ov("wristPulse", "leo", 1, -0.55, [{ word: "trigger" }])] }],
  /* 20 Nine. Eight. Seven. (the digits match the voice) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.9, 1.9, 2.4], [0.2, 2.1, -2.2], 30, { creep: 0.04 })], ["statue.", cu("gym", "leo", 8, 2.8, 50, { creep: 0.1 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined"], { frozen: true })],
    props: [GBALL(), tint("blue"), tmr("dex", "F0:10>F0:09>F0:08>F0:07", [{ t: -1 }, { word: "Nine." }, { word: "Eight." }, { word: "Seven." }], 0.45), ov("sweatDrop", "leo", -1, 0.0, [{ word: "statue." }]), ice("leo", SHOW)] }],
  /* 21 At one second left I froze time myself: nobody moves a muscle, only the wrist band erupts purple (the blue tint never drops) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.9, 1.9, 2.4], [0.2, 2.1, -2.2], 30, { creep: 0.04 })], ["froze", cu("gym", "leo", 6, 3.4, 50, { creep: 0.1 })], ["inside", A([2.6, 1.6, 4.6], [0.0, 1.1, -0.8], 22, { creep: 0.08 })]],
    actors: [ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["determined", "smile", 1.6], { frozen: true, gesture: "hang", snaps: [{ word: "myself.", expr: "smile", hold: 1.0 }] }), ac("gym", "kidA", ["shock"], { frozen: true }), ac("gym", "kidB", ["shock"], { frozen: true })],
    props: [GBALL(), tint("blue>purple", [{ t: -1 }, { word: "inside" }]), tmr("dex", "F0:02>F0:01", [{ t: -1 }, { word: "one" }], 0.45), ov("wristPulse", "leo", 1, -0.55, [{ word: "froze" }, { word: "time" }]), ov("smugSparkle", "leo", 1, 0.0, [{ word: "myself." }]), { id: "frostRing", variant: "purple", at: [-1.4, 0, 0.0], steps: [{ word: "inside" }] } as PropS] }],
  /* 22 Dex's timer glitches and LOCKS: three hours (glitch cut #4 on "glitched."; the tint cracks to purple) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([0.9, 1.9, 2.4], [0.2, 2.1, -2.2], 30, { creep: 0.05 })], ["glitched.", A([1.6, 1.9, 2.4], [0.2, 2.1, -2.2], 28, { creep: 0.08 })], ["Three", A([1.2, 2.5, 1.2], [0.2, 2.5, -2.2], 40, { creep: 0.1 })]],
    actors: [ac("gym", "dex", ["angry", "shock", 1.4], { frozen: true, airborne: true, gesture: "raiseHand", snaps: [{ word: "Locked.", expr: "shock", hold: 1.0 }] }), ac("gym", "leo", ["smile"], { frozen: true })],
    props: [GBALL(), tint("blue>purple>purple", [{ t: -1 }, { word: "glitched." }]), tmr("dex", "F0:01>L03:00:00", [{ t: -1 }, { word: "glitched." }], 0.45), { id: "iceLock", at: [0, 0, 0], scale: 0.6, hover: { who: "dex", side: 1, lift: -0.6 }, steps: [{ word: "Locked." }] } as unknown as PropS, ov("shockLines", "dex", -1, 0.0, [{ word: "Locked." }])], shake: [{ word: "glitched." }, { word: "Locked." }] as never }],
  /* 23 Leo walks around him, takes the ball, and sets it two inches from his nose (the ball AND Dex's crossed eyes in one frame) */ [{ sc: "gym", amb: "elb_freeze_void", light: "interior",
    cuts: [[null, A([-3.0, 1.5, 2.8], [-0.2, 1.4, -0.8], 24, { creep: 0.1 }), true], ["took", A([1.6, 2.0, 0.4], [0.2, 2.2, -2.0], 40, { creep: 0.06 })], ["set", A([1.9, 2.5, 0.6], [0.2, 2.3, -2.05], 34, { creep: 0.04 })]],
    actors: [ac("gym", "dex", ["shock", "confused", 2.6], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["smile"], { at: [-1.4, 0, 0.8], walk: { to: [-0.3, 0, -0.9], t0: 0.0, t1: 2.2, view: "front" }, snaps: [{ word: "inches", expr: "smile", hold: 1.0 }] }), ac("gym", "kidA", ["shock"], { frozen: true })],
    props: [{ id: "gameBall", variant: "0,3,-9", at: [0, 0, 0], scale: 1, steps: SHOW, ball: [{ kind: "hold", t: 0, who: "dex", which: "hi" } as BallSeg, { ...w("took", 0.1), kind: "flight", from: { who: "dex", up: 0.4 }, to: NOSE, dur: 0.7, apex: 0.1 } as BallSeg, { ...w("took", 0.8), kind: "rest", at: NOSE } as BallSeg] } as unknown as PropS, tint("purple"), { id: "iceLock", at: [0, 0, 0], scale: 0.6, hover: { who: "dex", side: 1, lift: -0.6 }, steps: SHOW } as unknown as PropS, tmr("dex", "L03:00:00", SHOW, 0.45), ov("smugSparkle", "leo", 1, 0.0, [{ word: "set" }])] }],
  /* 24 time starts again for everyone but Dex */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.6, 1.4, 4.4], [0.0, 1.5, -1.0], 22, { creep: 0.1 })], ["everyone", A([1.8, 1.8, 3.4], [0.5, 1.7, -1.8], 28, { creep: 0.08 })]],
    actors: [ac("gym", "dex", ["shock"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["smile"], { at: [-1.4, 0, 0.0] }), ac("gym", "kidA", ["shock", "laugh", 1.2]), ac("gym", "kidB", ["shock", "laugh", 1.2]), ac("gym", "park", ["shock"], { gesture: "stop" }), ac("gym", "kidC", ["shock"]), ac("gym", "kidE", ["shock"])],
    props: [GBALL(NOSE), tmr("dex", "L03:00:00", SHOW, 0.45), ice("dex", SHOW, -0.7), ov("shockLines", "park", 1, 0.0, [{ word: "everyone" }])] }],
  /* 25 kids laugh and photograph the floating Dex; the ball AND his crossed eyes in frame */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.4, 1.3, 3.8], [0.0, 1.4, -1.5], 26, { creep: 0.1 })], ["photos.", A([-1.6, 1.4, 1.0], [0.2, 1.8, -2.2], 36, { creep: 0.08 })], ["crossed", A([1.9, 2.5, 0.6], [0.2, 2.3, -2.05], 34, { creep: 0.04 })]],
    actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand", snaps: [{ word: "crossed", expr: "confused", hold: 1.2 }] }), ac("gym", "kidA", ["laugh"], { gesture: "hold", hold: "phone" }), ac("gym", "kidB", ["laugh"], { snaps: [{ word: "laughed.", expr: "laugh", hold: 0.8 }] }), ac("gym", "kidE", ["laugh"], { at: [1.9, 0, -0.6], gesture: "hold", hold: "phone" }), ac("gym", "tia", ["laugh"], { at: [-0.9, 0, 0.7], gesture: "hold", hold: "phone" }), ac("gym", "leo", ["smile"], { at: [-1.6, 0, 0.5] })],
    props: [GBALL(NOSE), tmr("dex", "L03:00:00", SHOW, 0.45), ice("dex", SHOW, -0.7), ov("smugSparkle", "leo", 1, 0.0, [{ word: "Dex" }])] }],
  /* 26 Principal Hale walks in (round the kids), looks up, and HANGS a DO NOT TOUCH tag on Dex's floating shoe */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.0, 1.5, 6.4], [2.4, 1.2, 2.4], 24, { creep: 0.1 })], ["up,", A([-1.2, 1.4, 2.4], [0.4, 1.6, -1.8], 32, { creep: 0.1 })], ["sign", A([1.1, 1.5, 0.6], [0.35, 1.3, -1.9], 38, { creep: 0.05 })]],
    actors: [ac("gym", "hale", ["stern"], { at: [4.0, 0, 3.2], walk: { to: [0.75, 0, -1.7], t0: 0.0, t1: 2.8, view: "front" }, snaps: [{ word: "sign", expr: "smile", hold: 1.0 }] }), ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "kidA", ["laugh"], { at: [-2.0, 0, 0.8] }), ac("gym", "kidE", ["laugh"], { at: [2.6, 0, -0.6] })],
    props: [GBALL(NOSE), tmr("dex", "L03:00:00", SHOW, 0.45), ice("dex", SHOW, -0.7), { id: "noTouchTag", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: -1.3 }, steps: [{ word: "sign" }] } as PropS, ov("shockLines", "hale", 1, 0.0, [{ word: "up," }])] }],
  /* 27 Hale: Nobody touch him. Nobody photograph him. Okay... maybe one photo (his phone clearly aimed at Dex) */ [{ sc: "gym", amb: "elb_gym_crowd", light: "interior",
    cuts: [[null, A([2.0, 1.5, 1.8], [0.4, 1.4, -1.5], 28, { creep: 0.1 })], ["photo.", A([1.9, 1.5, 0.6], [0.5, 1.5, -1.4], 34, { creep: 0.05 })]],
    actors: [ac("gym", "hale", ["stern", "smile", 2.8], { at: [0.75, 0, -1.2], gesture: "hold", hold: "phone", keepFace: true, snaps: [{ word: "Nobody", expr: "stern", hold: 0.8 }, { word: "photo.", expr: "smile", hold: 1.0 }] }), ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" })],
    props: [GBALL(NOSE), tmr("dex", "L03:00:00", SHOW, 0.45), ice("dex", SHOW, -0.7), ov("smugSparkle", "hale", 1, 0.0, [{ word: "photo." }]), { id: "noTouchTag", at: [0, 0, 0], scale: 1, hover: { who: "dex", side: 1, lift: -1.3 }, steps: SHOW } as PropS], shake: [{ word: "Nobody" }] as never }],
  /* 28 he hung there through lunch, through math (a real classroom lesson, then back to Dex), and through the fire drill (the alarm, then back to Dex) */ [
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "through", n: 2 }, cuts: [[null, A([2.4, 1.4, 5.0], [0.0, 3.0, -10.0], 20, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "kidA", ["smile"], { at: [-1.4, 0, 0.4] }), ac("gym", "kidB", ["smile"], { at: [1.6, 0, 0.0] })],
      props: [GBALL(NOSE), { id: "wallClock", variant: "12:10", at: [0.0, 5.2, -12.9], scale: 4, steps: SHOW } as PropS, tmr("dex", "L02:50:00", SHOW, 0.45), ice("dex", SHOW, -0.7)] },
    { sc: "class", amb: "elb_classroom", light: "interior", until: { word: "and" }, cuts: [[null, A([1.8, 1.5, 2.8], [-0.4, 1.3, -1.6], 28, { creep: 0.1 })]],
      actors: [ac("class", "lee", ["neutral"], { at: [-1.0, 0, -2.4], gesture: "write" }), ac("class", "kidA", ["sad"], { at: [-0.9, 0, -0.6] }), ac("class", "kidB", ["sad"], { at: [0.9, 0, 0.2] })],
      props: [ov("sweatDrop", "kidA", -1, 0.0, SHOW)] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "fire" }, cuts: [[null, A([-2.4, 1.4, 4.2], [0.2, 2.0, -2.2], 28, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "lee", ["neutral"], { at: [-2.0, 0, 0.4] })],
      props: [GBALL(NOSE), tmr("dex", "L01:30:00", SHOW, 0.45), ice("dex", SHOW, -0.7)] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "drill." }, cuts: [[null, A([1.8, 1.9, -9.6], [2.5, 2.0, -12.9], 30, { creep: 0.04 })]],
      actors: [], props: [{ id: "alarmStrobe", at: [2.5, 2.0, -12.9], scale: 3, steps: SHOW } as PropS] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", cuts: [[null, A([2.4, 1.4, 4.0], [0.0, 2.0, -2.2], 24, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused"], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "park", ["shock"], { at: [-2.2, 0, -0.6], gesture: "pointUp" }), ac("gym", "kidA", ["shock"], { at: [1.4, 0, 0.6] })],
      props: [GBALL(NOSE), tmr("dex", "L00:55:00", SHOW, 0.45), ice("dex", SHOW, -0.7), ov("shockLines", "park", 1, 0.0, SHOW)] }],
  /* 29 the closer: Dex unfreezes at three; it's 2:59, and I'm already running (Leo runs from the cracking Dex toward the exit) */ [
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "It's" }, cuts: [[null, A([2.4, 1.4, 4.0], [0.0, 2.0, -2.2], 24, { creep: 0.1 })]],
      actors: [ac("gym", "dex", ["confused", "angry", 2.6], { frozen: true, airborne: true, gesture: "raiseHand" }), ac("gym", "leo", ["nervous"], { at: [-1.4, 0, 0.8], snaps: [{ word: "unfreezes", expr: "scared", hold: 1.0 }] })],
      props: [GBALL(NOSE), tmr("dex", "L00:00:03", SHOW, 0.45), ice("dex", SHOW, -0.7), ov("freezeCrack", "dex", 1, -0.7, [{ word: "three" }], 0.9)] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", until: { word: "and" }, cuts: [[null, A([0.0, 3.8, -8.0], [0.0, 5.0, -12.9], 50, { creep: 0.05 })]],
      actors: [], props: [{ id: "wallClock", variant: "2:59>3:00", at: [0.0, 5.2, -12.9], scale: 4, steps: [{ t: -1 }, { t: 0.9 }] } as PropS] },
    { sc: "gym", amb: "elb_gym_crowd", light: "interior", cuts: [[null, A([-1.0, 1.4, 7.0], [0.0, 1.0, 0.0], 28, { creep: 0.04 })], ["running.", A([-1.0, 1.4, 7.6], [-0.6, 1.0, 3.0], 28, { creep: 0.04 })]],
      actors: [ac("gym", "leo", ["scared"], { at: [0.0, 0, -0.6], walk: { to: [-1.4, 0, 6.2], t0: 0.0, t1: 3.2, mode: "run", view: "front" }, snaps: [{ word: "running.", expr: "grin", hold: 1.0 }] }), ac("gym", "dex", ["angry"], { frozen: true, airborne: true, gesture: "raiseHand" })],
      props: [GBALL(NOSE), ice("dex", SHOW, -0.7), ov("freezeCrack", "dex", 1, -0.7, SHOW, 0.9), tmr("dex", "L00:00:01", SHOW, 0.45), ov("sweatDrop", "leo", -1, 0.0, SHOW)], shot: { hold: 1.2 } }],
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
  voice: "leo", voices: { leo: "leo", dex: "e4Rival", dexG: "e4Rival", hale: "e4Principal" }, narration: "continuous",
  captionStyle: "viral", captionKeys: ["freeze", "frozen", "time", "Dex", "Locked", "hours", "glitched", "ten", "seconds", "one", "unfreezes", "running", "poster", "Nobody"],
  // Morning Mood (-14 LUFS, scored + no-music dual export); ONE hard silence: the score is cut dead from 109.31 s (1.0 s before the double-freeze bass drop on "glitched." at 110.31 s) and stays out through the drop and the ice-lock until Leo walks ("walked")
  music: { file: "morning-mood", gain: 0, cuts: [{ at: 109.31, resume: { word: "walked" } }] },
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
      { fact: "you cannot move inside someone else's freeze, but you can still trigger your own", said: "You can't move inside someone else's freeze—but you can still trigger your own" },
      { fact: "Leo's freeze inside Dex's locks him", said: "A freeze inside his freeze" },
      { fact: "Dex is locked for three hours", said: "Locked. Three hours" },
      { fact: "when it ends", said: "Dex unfreezes at three o'clock" },
    ],
  },
  shots: shotsOf(),
};

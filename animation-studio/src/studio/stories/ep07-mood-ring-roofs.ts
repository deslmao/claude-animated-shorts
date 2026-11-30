// EPISODE 7: "The Mood-Ring Roofs" (productions/ep07-mood-ring-roofs/script.md): Engine 4 + 4.5 + cleanLook, FIVE Blender-baked vignettes (main street, Dad's bakery, the Mayor's rooftop, his basement switchboard, his balcony and plaza).
// Every roof in town has a lantern: cyan = calm, red = angry (a $500 fine; $50 Calm-Down Tea turns it back). The Mayor's lantern stays cyan while he screams, because the lanterns never read moods: he flips the switches himself.
// Colour coding: CYAN (#00E5FF) = calm / safe / the tea, RED (#FF2A2A) = angry / fined. Lighting arc: sunny storybook (Act 1) -> overcast and night blue (Act 2) -> golden hour (the Act 3 payoff).
// Audio: high-density SFX (the MyInstants pack for the Act 1 gags, none after 0:42 but foley); the clue callbacks buzz-click / ka-ching / glass-scrape reuse the SAME clips in every act.
import type { Storyboard, Line } from "../story/types";
import { fovMm, blurMm } from "../engine4/camera";
import { type PlayMove } from "../engine4/motion";

type V = [number, number, number];
type Who = "narrator" | "mayor";
type Snd = [string, number, string, number?, number?][];
type Ex6 = { voice?: string; context?: { before?: string; after?: string }; pauses?: { after: string; n?: number; s: number }[] };
const S: [Who, string, Snd?, Ex6?][] = [
  /* 1 */ ["narrator", "Every roof in town has a glowing lantern. Get angry, it turns red, and you owe the Mayor five hundred dollars. So why did the Mayor's lantern stay bright blue while he screamed in my dad's face?", [["Every", 1, "mi:whoosh", -6, 0.1], ["glowing", 1, "mi:sparkle", -9, 0], ["Get", 1, "mi:pop", -6, 0], ["red,", 1, "mi:buzz-click", -3, 0], ["five", 1, "mi:ka-ching", -4, 0], ["So", 1, "mi:record-scratch", -5, 0], ["lantern", 2, "mi:whoosh", -7, -0.2], ["screamed", 1, "mi:vine-boom", -5, 0]]],
  /* 2 */ ["narrator", "So nobody here is allowed to get mad. Drop your ice cream? Smile! Someone steps on your shoe? Say thank you! Or the Peace Patrol shows up.", [["So", 1, "mi:whoosh", -8, 0], ["mad.", 1, "mi:cartoon-sneak", -8, -0.5], ["Drop", 1, "mi:cartoon-bonk", -6, 0.2], ["cream?", 1, "mi:splat", -5, 0], ["Smile!", 1, "mi:goofy-ding", -8, 0], ["Someone", 1, "mi:cartoon-slip", -4, 0], ["steps", 1, "mi:heavy-thud", -4, 0], ["thank", 1, "mi:goofy-ding", -8, 0.1], ["Peace", 1, "mi:door-knock", -6, 0.2], ["up.", 1, "mi:vine-boom", -5, -0.2]]],
  /* 3 */ ["narrator", "If your roof turns red, you pay a five hundred dollar fine, and the only way to turn it back blue is buying the Mayor's... fifty-dollar Calm-Down Tea. My dad's the town electrician, and even he's banned from the lanterns. Never touch the Mayor's wires, Leo. I didn't care. Until Friday.", [["red,", 1, "mi:buzz-click", -3, 0.1], ["fine,", 1, "mi:ka-ching", -4, 0], ["turn", 1, "mi:swoosh", -9, 0], ["buying", 1, "mi:coin-jingle", -10, 0], ["fifty-dollar", 1, "mi:ka-ching", -4, 0.2], ["Calm-Down", 1, "mi:sparkle", -9, 0], ["Tea.", 1, "mi:pop", -5, -0.1], ["electrician,", 1, "mi:electric-zap", -8, 0], ["banned", 1, "mi:swoosh", -8, 0], ["Never", 1, "mi:low-bass-hit", -6, 0], ["Leo.", 1, "mi:whoosh", -8, 0.1], ["Friday.", 1, "mi:riser", -9, -0.6]]],
  /* 4 */ ["narrator", "Every Friday at five, a garbage truck honks. Click! Half our street flashed red, including Dad's bakery. The Mayor walked over with his hand out for the money. Dad wasn't even angry. Then the Mayor screamed right in his face.", [["Friday", 1, "mi:whoosh", -8, 0], ["honks.", 1, "mi:truck-horn", -3, -0.5], ["Click!", 1, "mi:buzz-click", -3, 0], ["Click!", 1, "mi:buzz-click", -3, 0.22], ["Click!", 1, "mi:buzz-click", -3, 0.44], ["Half", 1, "mi:swoosh", -8, 0], ["bakery.", 1, "mi:buzz-click", -3, -0.3], ["walked", 1, "step_hard", -6, 0], ["hand", 1, "mi:coin-jingle", -9, 0], ["angry.", 1, "el_hit_sub", -6, -0.3], ["screamed", 1, "el_caller_shout2", -9, 0]]],
  /* 5 */ ["narrator", "Dad handed over our rent money. But I wasn't watching the Mayor. I was watching his mansion roof. Bright. Glowing. Blue. So I thought: how is it still blue when the Mayor is screaming? This isn't normal.", [["handed", 1, "el_pen_scratch", -8, 0], ["money.", 1, "mi:ka-ching", -4, -0.3], ["But", 1, "mi:swoosh", -8, 0], ["mansion", 1, "el_riser_short", -9, -0.1], ["Bright.", 1, "mi:sparkle", -8, 0], ["Blue.", 1, "el_hit_sub", -5, 0], ["thought:", 1, "el_heart_slow", -8, 0], ["normal.", 1, "el_sting_strings", -8, -0.2]]],
  /* 6 */ ["narrator", "That night, I climbed onto his roof and scraped the lantern. Turns out it was blue paint all along, not his light. Underneath, a cheap flashlight. Through his basement window: a switchboard labeled with every street, and a ledger. Friday quota: twelve red roofs, six thousand dollars. The lanterns never read our moods. He flipped the switches himself.", [["climbed", 1, "creak", -8, 0], ["onto", 1, "step_hard", -7, 0], ["scraped", 1, "mi:glass-scrape", -3, 0], ["Turns", 1, "mi:swoosh", -9, 0], ["blue", 1, "chair_scrape", -8, 0], ["all", 1, "mi:sparkle", -10, 0], ["Underneath,", 1, "mi:swoosh", -9, 0.2], ["roof", 1, "step_hard", -8, 0], ["flashlight.", 1, "mi:camera-flash", -7, -0.4], ["basement", 1, "step_floor", -7, 0], ["switchboard", 1, "el_counter_tick", -7, 0], ["ledger.", 1, "el_pen_scratch", -8, -0.2], ["dollars.", 1, "mi:ka-ching", -4, -0.2], ["moods.", 1, "mi:buzz-click", -3, -0.5], ["flipped", 1, "mi:electric-zap", -8, 0], ["himself.", 1, "el_sting_strings", -7, -0.2]]],
  /* 7 */ ["narrator", "Next morning, the Mayor stood on his balcony.", [["Next", 1, "mi:whoosh", -8, 0], ["stood", 1, "step_hard", -9, 0], ["balcony.", 1, "crowd_murmur", -12, 0.2]]],
  /* 8 */ ["mayor", "We need to keep the peace! Control your moods!", [["We", 1, "mi:applause", -14, 0], ["moods!", 1, "mi:swoosh", -9, 0.1]], { context: { before: "The pompous Mayor, lecturing the crowd from his balcony, smug and loud:" } }],
  /* 9 */ ["narrator", "I slipped into his basement and slammed the master switch. Every roof snapped back to blue. Then I climbed up, scraped off his fake paint, and wired a red bulb to his microphone.", [["slipped", 1, "mi:door-creak", -8, 0], ["slammed", 1, "mi:heavy-thud", -3, -0.2], ["switch.", 1, "mi:electric-zap", -6, 0], ["Every", 1, "mi:buzz-click", -3, 0.1], ["Every", 1, "mi:swoosh", -8, 0], ["climbed", 1, "creak", -8, 0], ["up,", 1, "step_hard", -8, 0], ["scraped", 1, "mi:glass-scrape", -3, 0], ["fake", 1, "chair_scrape", -8, 0], ["wired", 1, "mi:coin-jingle", -10, 0], ["bulb", 1, "step_hard", -9, 0.3]]],
  /* 10 */ ["narrator", "The Mayor stared at the blue roofs, grabbed his mic, and screamed:", [["stared", 1, "mi:swoosh", -8, 0], ["grabbed", 1, "mi:heavy-thud", -6, 0], ["screamed:", 1, "mi:mic-feedback", -8, -0.2]]],
  /* 11 */ ["mayor", "WHO TOUCHED MY SWITCHES?!", [["WHO", 1, "mi:mic-feedback", -5, -0.1]], { context: { before: "The pompous Mayor, bellowing into a microphone, furious:" } }],
  /* 12 */ ["narrator", "And his own roof blazed red.", [["And", 1, "mi:buzz-click", -2, 0.05], ["red.", 1, "mi:alarm-buzz", -4, -0.35]]],
  /* 13 */ ["narrator", "The whole town heard.", [["heard.", 1, "mi:low-bass-hit", -6, 0.1]], { voice: "leoAlt" }],
  /* 14 */ ["narrator", "Nobody feared a red roof anymore. The town marched up his steps and made him give back every coin in his vault. By sunset the switchboard was smashed, and for the first time in years, nobody had to fake a smile.", [["Nobody", 1, "mi:crowd-boo", -11, 0], ["feared", 1, "mi:swoosh", -9, 0], ["anymore.", 1, "step_hard", -6, 0], ["town", 1, "step_hard", -6, 0], ["marched", 1, "step_hard", -5, 0], ["marched", 1, "mi:crowd-boo", -12, 0.4], ["up", 1, "step_hard", -6, 0], ["steps", 1, "step_hard", -5, 0], ["made", 1, "step_hard", -6, 0.1], ["coin", 1, "mi:ka-ching", -4, 0], ["every", 1, "mi:coin-jingle", -9, 0], ["vault.", 1, "mi:ka-ching", -4, 0.3], ["sunset", 1, "hammer", -3, 0.2], ["sunset", 1, "mi:electric-zap", -6, 0.2], ["switchboard", 1, "hammer", -3, 0], ["switchboard", 1, "mi:electric-zap", -6, 0], ["smashed,", 1, "hammer", -2, -0.05], ["smashed,", 1, "mi:heavy-thud", -3, -0.05], ["first", 1, "mi:sparkle", -9, 0], ["nobody", 1, "mi:swoosh", -9, 0], ["fake", 1, "mi:coin-jingle", -12, 0], ["smile.", 1, "mi:applause", -12, -0.5]]],
];
const GAP: Record<number, number> = { 3: 0.3, 4: 0.6, 5: 0.4, 6: 0.6, 7: 0.5, 8: 0.2, 9: 0.2, 10: 0.4, 12: 0.3, 13: 1.5, 14: 0.8 };   // dead air before "The whole town heard." (the 1.5 s silence drop after the lantern blazes red), plus breathing room

// ---- where everyone stands, per scene: [x, floor y (or surface top), z]
const POS: Record<string, Record<string, V>> = {
  st: { mayor: [0.35, 0.12, -1.25], dad: [-0.55, 0.12, -1.25], nb: [1.7, 0.12, -1.3], kid: [-1.9, 0.12, -1.3], p1: [-0.95, 0.12, -1.45], p2: [-0.35, 0.12, -1.45], res: [-1.7, 0.12, -1.3], leo: [1.3, 0.12, -1.0] },
  bk: { dad: [1.7, 0.12, 0.5], leo: [0.1, 0.12, 0.95], dadF: [1.15, 0.12, -0.3], leoF: [0.55, 0.12, -0.3] },
  rf: { leo: [-0.5, 0, 0.5] },
  sb: { leo: [1.3, 0, -1.6] },
  pz: { mayor: [0.0, 3.37, -2.4], mayorD: [0.0, 0.75, -1.9], dad: [-0.9, 0.45, -0.1], leo: [0.8, 0.45, -0.1], c1: [-1.8, 0.3, 0.4], c2: [1.9, 0.3, 0.4], c3: [-1.2, 0.15, 0.9], c4: [1.3, 0.15, 0.9], c5: [-1.3, 0.6, -0.6], c6: [1.3, 0.6, -0.6], c7: [-2.6, 0.0, 1.6], c8: [2.6, 0.0, 1.6], c9: [0.0, 0.0, 2.2] },
};
const CROWN: Record<string, number> = { leo: 1.3, kid: 1.3, dad: 1.75, dadF: 1.75, leoF: 1.3, mayor: 1.85, mayorD: 1.85, nb: 1.7, p1: 1.75, p2: 1.75, res: 1.7 };
type C = Storyboard["shots"][number]["camera"];
type K = NonNullable<Storyboard["shots"][number]["actors"][number]["keys"]>;
const rad = Math.PI / 180;
const A = (pos: V, look: V, mm: number, o: { creep?: number; roll?: number } = {}): C => ({ move: "at" as const, pos, look, fov: fovMm(mm), blur: blurMm(mm) + (mm >= 50 ? 2 : 0), ...o }) as never;
type Opt = { creep?: number; roll?: number; at?: V };
/** a camera d metres from an actor at `deg` degrees (0 = straight on), looking at the chest-to-head */
const view = (sc: string, who: string, deg: number, d: number, mm0: number, y: number | undefined, o: Opt = {}): C => {
  const mm = Math.min(mm0, d / 0.11);   // a gesture's hand must stay in the 9:16 frame (Episode 6 lesson): never tighter than d / 0.11 mm (an arm reaches about 0.55 m to the side)
  const p = o.at ?? POS[sc][who], H = (d * 24) / mm, centre = p[1] + (CROWN[who] ?? 1.7) - 0.3 - 0.1 * H;
  return A([p[0] + Math.sin(deg * rad) * d, y ?? centre, p[2] + Math.cos(deg * rad) * d], [p[0], centre, p[2]], mm, o);
};
type Face = [string, string?, number?];
type Ex = { facing?: string; keepFace?: boolean; sideMode?: "plank" | "hang" | "kneel"; flip?: boolean; at?: V; play?: PlayMove[]; hold?: string; walk?: { to: V; t0?: number; t1?: number; mode?: "walk" | "run"; view?: "back" | "front"; footfalls?: V[]; from?: { word: string; n?: number }; until?: { word: string; n?: number } }; mode?: string; slump?: number; look?: [number, number]; keys?: K; gesture?: string; frozen?: boolean | { from?: number; to?: number }[]; airborne?: boolean; snaps?: NonNullable<Storyboard["shots"][number]["actors"][number]["snaps"]>; talk?: [number, number][]; impactPop?: NonNullable<Storyboard["shots"][number]["actors"][number]["impactPop"]>; weightSlump?: NonNullable<Storyboard["shots"][number]["actors"][number]["weightSlump"]> };
const ac = (sc: string, who: string, face: Face, ex: Ex = {}) => {
  const p = ex.at ?? POS[sc][who];
  const keys: K = ex.keys ?? [{ t: 0, expr: face[0] as never, ...(ex.gesture ? { gesture: ex.gesture as never } : {}), ...(ex.slump ? { slump: ex.slump } : {}), ...(ex.look ? { look: ex.look } : {}) }, ...(face[1] ? [{ t: face[2] ?? 1.2, d: 0.34, expr: face[1] as never }] : [])];
  return { who, at: p, act: "neutral" as const, facing: (ex.facing ?? "camera") as never, keys, ...(ex.play ? { play: ex.play } : {}), ...(ex.hold ? { hold: ex.hold } : {}), ...(ex.keepFace ? { keepFace: true } : {}), ...(ex.walk ? { walk: ex.walk as never } : {}), ...(ex.mode ? { mode: ex.mode as never } : {}), ...(ex.frozen !== undefined ? { frozen: ex.frozen } : {}), ...(ex.airborne ? { airborne: true } : {}), ...(ex.snaps ? { snaps: ex.snaps } : {}), ...(ex.talk ? { talk: ex.talk } : {}), ...(ex.impactPop ? { impactPop: ex.impactPop } : {}), ...(ex.weightSlump ? { weightSlump: ex.weightSlump } : {}), ...(ex.sideMode ? { sideMode: ex.sideMode } : {}) };
};
type Cut = [string | null, C, boolean?, number?];
type Seg = { sc: string; amb: Amb; light?: Light; until?: { word: string; n?: number }; cuts: Cut[]; actors: ReturnType<typeof ac>[]; props?: PropS[]; shake?: (number | { word: string; n?: number })[]; shot?: Partial<Storyboard["shots"][number]> };
type Amb = string;
type Light = "day" | "night" | "interior";
type St = ({ t: number } | { word: string; n?: number })[];
const SHOW = [{ t: -1 }];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'—-]/g, "");
const COMIC = ["angerVein", "sweatDrop", "smugSparkle", "dripping"];
const ov = (id: string, who: string, side: 1 | -1, steps: St = SHOW, scale = 0.75): PropS => ({ id, at: [0, 0, 0] as V, scale, hover: { who, side, lift: 0, ...(COMIC.includes(id) ? { part: "head" as const } : {}) }, steps }) as PropS;
// the roof lanterns' glowing bulbs (live props): `v` = the states joined with ">" (cyan | red | flash | paint | off), one step per state change
const HX = [-3, -1.5, 0, 1.5, 3];
const lan = (at: V, v: string, steps: St): PropS => ({ id: "roofLantern", variant: v, at, scale: 1, steps }) as PropS;
const houses = (v: string, steps: St | ((i: number) => St)): PropS[] => HX.map((x, i) => lan([x, 3.25, -2.75], v, typeof steps === "function" ? steps(i) : steps));
const mansion = (v: string, steps: St = SHOW): PropS => lan([0, 7.74, -7.5], v, steps);
const veil = (): PropS => ({ id: "freezeTint", variant: "memory", at: [0, 0, 0] as V, scale: 1, steps: SHOW }) as PropS;
const SETLIGHT: Record<string, string> = { st: "e4MainStreet", bk: "e4BakeryExt", rf: "e4Rooftop", sb: "e4Switchboard", pz: "e4Plaza" };
type PropS = NonNullable<Storyboard["shots"][number]["props"]>[number];
const mix = (red: number[], steps: St = SHOW): PropS[] => HX.map((x, i) => lan([x, 3.25, -2.75], red.includes(i) ? "red" : "cyan", steps));
// the crowd marches up the mansion steps toward the Mayor's camera: ground strides, then one foot on each tread (0.5 m deep, 0.15 m high), angry faces and pointing
const TREAD: [number, number][] = [[0.9, 0.15], [0.4, 0.3], [-0.1, 0.45], [-0.6, 0.6]];
const march = (who: string, x: number, z0: number, stop: number, t1: number, gesture = "point"): ReturnType<typeof ac> => {
  const tr = TREAD.slice(0, stop + 1), last = tr[tr.length - 1], gz: number[] = []; for (let z = z0 - 0.7; z > 1.25; z -= 0.7) gz.push(z);
  const ff: V[] = [...gz.map((z) => [x, 0, z] as V), ...tr.slice(0, -1).map(([z, y]) => [x, y, z] as V)];
  return ac("pz", who, ["angry"], { at: [x, 0, z0], gesture, keepFace: true, walk: { to: [x, last[1], last[0]], t0: 0, t1, mode: "walk", view: "front", footfalls: ff } });
};
// a scraping stroke: the arm alternates between the chest and the lantern, with the scraper in hand
const scrapeKeys = (t0: number, t1: number, last?: { gesture: string; hold: string | null }): K => { const ks: K = []; for (let t = t0, i = 0; t < t1; t += 0.32, i++) ks.push({ t, d: 0.1, expr: "determined" as never, gesture: (i % 2 ? "holdProp" : "raiseHand") as never, hold: "scraper" } as never); if (last) ks.push({ t: t1, d: 0.2, expr: "determined" as never, gesture: last.gesture as never, hold: last.hold } as never); return ks; };
const climbLeo = (x: number) => ac("rf", "leo", ["determined"], { at: [x, -1.15, 2.35], airborne: true, keepFace: true, walk: { to: [x, 0, 1.6], t0: 0.1, t1: 2.0, mode: "walk", view: "back", footfalls: [[x, -0.85, 2.35], [x, -0.55, 2.35], [x, -0.25, 2.35]] } });
const SEGS: Seg[][] = [
  /* 1 HOOK: the lanterns, the rule, the Mayor screaming under his own bright cyan lantern */ [
    { sc: "st", amb: "amb_square", light: "day", until: { word: "Get" }, cuts: [[null, A([2.4, 3.6, 4.6], [0, 2.7, -3.0], 24, { creep: 0.1 })]], actors: [], props: [...houses("cyan", SHOW), mansion("cyan")] },
    { sc: "st", amb: "amb_square", light: "day", until: { word: "So" }, cuts: [[null, A([0.7, 0.9, 1.0], [0, 3.15, -2.75], 38, { creep: 0.05 })], ["owe", view("st", "mayor", 15, 3.0, 28, undefined, { creep: 0.04, at: [1.9, 0.12, -1.25] })]],
      actors: [ac("st", "mayor", ["stern", "angry", 1.2], { at: [1.9, 0.12, -1.25], gesture: "handoff", keepFace: true })], props: [...HX.map((x, i) => lan([x, 3.25, -2.75], i === 2 ? "cyan>red" : "cyan", i === 2 ? [{ t: -1 }, { word: "red," }] : SHOW)), mansion("cyan")] },
    { sc: "st", amb: "amb_square", light: "day", cuts: [[null, A([1.8, 1.5, 2.2], [-0.1, 1.4, -1.3], 24, { creep: 0.05 })], ["lantern", A([0.5, 3.4, 1.6], [0, 7.4, -7.5], 42, { creep: 0.04 })], ["screamed", view("st", "mayor", -20, 2.3, 36, undefined, { creep: 0.05 })]],
      actors: [ac("st", "mayor", ["angry"], { gesture: "point", keepFace: true, snaps: [{ word: "screamed", expr: "angry", hold: 1.2 }] }), ac("st", "dad", ["stern"], { gesture: "crossArms", keepFace: true })], props: [...houses("cyan", SHOW), mansion("cyan"), ov("angerVein", "mayor", 1, [{ word: "screamed" }])], shake: [{ word: "screamed" }] as never }],
  /* 2 the rule, in plain words: nobody may get mad; the ice cream; the shoe; the Peace Patrol */ [
    { sc: "bk", amb: "amb_square", light: "day", until: { word: "Drop" }, cuts: [[null, A([-0.2, 0.9, 2.8], [-1.5, 1.3, -0.2], 24, { creep: 0.04 })]],
      actors: [ac("bk", "dad", ["scared"], { at: [-1.5, 0.12, -0.2], keepFace: true, keys: [{ t: 0, expr: "scared", gesture: "hang" }, { t: 1.2, d: 0.25, expr: "smile_closed", gesture: "hang" }] })], props: [lan([-0.4, 4.27, -2.1], "cyan", SHOW), ov("sweatDrop", "dad", 1, SHOW)] },
    { sc: "st", amb: "amb_square", light: "day", until: { word: "Someone" }, cuts: [[null, A([-1.0, 0.7, 0.5], [-1.9, 1.0, -1.3], 34, { creep: 0.04 })], ["Smile!", view("st", "kid", 15, 2.2, 45, undefined, { creep: 0.04 })]],
      actors: [ac("st", "kid", ["smile"], { keepFace: true, keys: [{ t: 0, expr: "smile", gesture: "hold", hold: "iceCreamCone" }, { t: 0.6, d: 0.15, expr: "shock", gesture: "hang", hold: null }, { t: 1.6, d: 0.3, expr: "smile_closed", gesture: "hang" }] })],
      props: [...houses("cyan", SHOW), { id: "streetProp", variant: "cone", at: [-1.8, 0.12, -1.0], scale: 1, steps: [{ t: 0.6 }] } as PropS] },
    { sc: "st", amb: "amb_square", light: "day", cuts: [[null, A([-0.4, 1.0, 3.0], [-0.4, 1.2, -1.0], 30, { creep: 0.04 })], ["Peace", A([-2.4, 0.9, 0.4], [-3.1, 1.2, -2.3], 36, { creep: 0.04 })]],
      actors: [ac("st", "res", ["neutral"], { at: [-0.8, 0.12, -1.0], keepFace: true, keys: [{ t: 0, expr: "neutral", gesture: "hang" }, { t: 0.9, d: 0.12, expr: "pained", gesture: "hang" }, { t: 2.0, d: 0.25, expr: "grin", gesture: "thumbsUp" }] }), ac("st", "nb", ["worried"], { at: [0.8, 0.12, -1.0], walk: { to: [-0.15, 0.12, -1.0], t0: 0.1, t1: 0.9, mode: "walk" }, keepFace: true }), ac("st", "p1", ["stern"], { at: [-3.2, 0.12, -2.3], gesture: "raiseHand", keepFace: true })],
      props: [...houses("cyan", SHOW)] }],
  /* 3 the fine, the Calm-Down Tea (a clear two-way handoff), Dad the banned electrician, the warning */ [
    { sc: "st", amb: "amb_square", light: "day", until: { word: "buying" }, cuts: [[null, A([1.2, 1.0, 1.4], [1.5, 3.0, -2.5], 36, { creep: 0.04 })], ["pay", A([-0.5, 1.4, 2.2], [-0.8, 1.3, -1.4], 24, { creep: 0.04 })], ["back", A([1.2, 0.9, 1.6], [1.5, 3.1, -2.6], 36, { creep: 0.04 })]],
      actors: [ac("st", "res", ["pained"], { gesture: "handoff", hold: "cashBundle", keepFace: true }), ac("st", "p1", ["stern"], { gesture: "crossArms", keepFace: true })],
      props: [...HX.map((x, i) => lan([x, 3.25, -2.75], i === 3 ? "cyan>red" : "cyan", i === 3 ? [{ t: -1 }, { word: "red," }] : SHOW)), mansion("cyan")] },
    { sc: "st", amb: "amb_square", light: "day", until: { word: "My" }, cuts: [[null, A([-0.1, 1.2, 4.4], [-0.1, 1.25, -1.25], 26, { creep: 0.04 })], ["fifty-dollar", A([0.0, 1.2, 2.3], [0.0, 1.15, -1.25], 28, { creep: 0.02 }), true]],
      actors: [
        ac("st", "res", ["sad"], { at: [-0.45, 0.12, -1.25], keepFace: true, keys: [{ t: 0, expr: "sad", gesture: "holdProp", hold: "bill50" }, { t: 1.0, d: 0.2, expr: "sad", gesture: "handoff", hold: null }, { t: 1.9, d: 0.2, expr: "sad", gesture: "hang" }, { t: 3.3, d: 0.25, expr: "smile_closed", gesture: "holdProp", hold: "teaBottle" }] }),
        ac("st", "p1", ["stern"], { at: [0.45, 0.12, -1.25], keepFace: true, keys: [{ t: 0, expr: "stern", gesture: "hang" }, { t: 0.9, d: 0.2, expr: "stern", gesture: "handoff", hand: -1 }, { t: 1.5, d: 0.15, expr: "stern", gesture: "holdProp", hold: "bill50" }, { t: 2.9, d: 0.1, expr: "stern", gesture: "holdProp", hold: "teaBottle" }, { t: 3.25, d: 0.15, expr: "stern", gesture: "handoff", hand: -1, hold: null }, { t: 3.6, d: 0.2, expr: "stern", gesture: "hang" }] })],
      props: [lan([-0.4, 3.25, -2.75], "red>cyan", [{ t: -1 }, { word: "Calm-Down" }]), ...[-3, -1.5, 0, 1.5, 3].map((x) => lan([x, 3.25, -2.75], "cyan", SHOW)), mansion("cyan")] },
    { sc: "bk", amb: "amb_square", light: "day", until: { word: "Never" }, cuts: [[null, A([0.9, 1.3, 3.0], [1.2, 1.5, 0.4], 30, { creep: 0.04 })], ["electrician,", A([2.0, 2.2, 2.0], [2.2, 2.8, 0.3], 38, { creep: 0.04 })], ["banned", A([0.0, 0.8, 3.2], [-0.4, 3.8, -2.1], 36, { creep: 0.04 })]],
      actors: [ac("bk", "dad", ["determined"], { at: [1.25, 0.12, 0.45], gesture: "holdProp", hold: "scraper", keepFace: true })], props: [lan([-0.4, 4.27, -2.1], "cyan", SHOW)] },
    { sc: "bk", amb: "amb_square", light: "day", until: { word: "I" }, cuts: [[null, view("bk", "dad", -20, 2.6, 34, undefined, { creep: 0.04, at: [1.25, 0.12, 0.45] })], ["Leo.", view("bk", "leo", 30, 2.3, 40, undefined, { creep: 0.04 })]],
      actors: [ac("bk", "dad", ["stern"], { at: [1.25, 0.12, 0.45], gesture: "warn", keepFace: true }), ac("bk", "leo", ["worried"], { gesture: "hang", keepFace: true })], props: [lan([-0.4, 4.27, -2.1], "cyan", SHOW)] },
    { sc: "st", amb: "amb_square", light: "day", cuts: [[null, A([-0.5, 4.4, 4.6], [2.2, 3.0, -6.2], 26, { creep: 0.08 })]], actors: [], props: [...houses("cyan", SHOW), mansion("cyan")] }],
  /* 4 ACT 2: Friday at five (overcast): the horn, the click, the red street, the Mayor with his hand out, the scream */ [
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "Click!" }, cuts: [[null, A([2.9, 2.0, 4.6], [2.0, 1.55, 2.75], 45, { creep: 0.03 })], ["truck", A([-1.5, 1.4, 4.4], [1.5, 1.2, 2.3], 28, { creep: 0.05 })]], actors: [], props: [...houses("cyan", SHOW), { id: "garbageTruck", at: [2.0, 0, 1.8], scale: 1, steps: SHOW } as PropS], shake: [{ word: "honks." }] as never },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "including" }, cuts: [[null, A([-3.7, 0.7, 0.2], [3.0, 2.8, -2.6], 30, { creep: 0.04 })], ["street", A([0.5, 1.4, 4.4], [0, 2.6, -2.8], 26, { creep: 0.04 })]], actors: [], props: [...HX.map((x, i) => lan([x, 3.25, -2.75], i % 2 === 0 ? "cyan>red" : "cyan", i % 2 === 0 ? [{ t: -1 }, { t: 0.1 + 0.17 * i }] : SHOW)), mansion("cyan")], shake: [0.1] as never },
    { sc: "bk", amb: "amb_city_day", light: "night", until: { word: "The" }, cuts: [[null, A([0.2, 0.9, 3.4], [-0.4, 4.0, -2.1], 34, { creep: 0.04 })]], actors: [], props: [lan([-0.4, 4.27, -2.1], "cyan>red", [{ t: -1 }, { t: 0.3 }])] },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "Dad" }, cuts: [[null, A([-0.2, 1.0, 3.6], [0.35, 1.3, -1.25], 30, { creep: 0.04 })], ["hand", view("st", "mayor", 20, 2.4, 40, undefined, { creep: 0.04 })]],
      actors: [ac("st", "mayor", ["stern"], { at: [2.6, 0.12, -1.25], walk: { to: [0.35, 0.12, -1.25], t0: 0, t1: 1.5, mode: "walk" }, gesture: "point", keepFace: true }), ac("st", "dad", ["neutral"], { gesture: "hang", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan")] },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "Then" }, cuts: [[null, view("st", "dad", 10, 2.3, 40, undefined, { creep: 0.04 })]], actors: [ac("st", "dad", ["smile_closed"], { gesture: "hang", keepFace: true }), ac("st", "mayor", ["stern"], { gesture: "point", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan")] },
    { sc: "st", amb: "amb_city_day", light: "night", cuts: [[null, view("st", "mayor", -25, 2.0, 40, undefined, { creep: 0.04 })], ["face.", A([0.2, 1.5, 0.8], [-0.1, 1.5, -1.25], 50, { creep: 0.03 }), true]],
      actors: [ac("st", "mayor", ["angry"], { gesture: "point", keepFace: true }), ac("st", "dad", ["neutral"], { gesture: "hang", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan"), ov("angerVein", "mayor", 1, SHOW)], shake: [{ word: "screamed" }] as never }],
  /* 5 the rent money, the clue (the Mayor's own lantern is bright cyan), and the question the viewer is led through */ [
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "But" }, cuts: [[null, A([0.0, 1.3, 1.0], [-0.1, 1.2, -1.25], 42, { creep: 0.03 })], ["money.", A([0.0, 1.15, 0.5], [0.0, 1.15, -1.25], 65, { creep: 0.02 }), true]],
      actors: [ac("st", "dad", ["sad"], { gesture: "handoff", hold: "cashBundle", keepFace: true }), ac("st", "mayor", ["stern"], { gesture: "handoff", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan")] },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "So" }, cuts: [[null, A([0.9, 1.6, -0.4], [0.2, 4.0, -7.0], 34, { creep: 0.04 })], ["Bright.", A([0.3, 3.0, 1.5], [0, 7.7, -7.5], 45, { creep: 0.03 })], ["Blue.", A([0.2, 3.4, 1.0], [0, 7.74, -7.5], 85, { creep: 0.02 }), true]],
      actors: [ac("st", "mayor", ["stern"], { gesture: "hang", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan")], shake: [{ word: "Blue." }] as never },
    { sc: "st", amb: "amb_city_day", light: "night", cuts: [[null, view("st", "mayor", -25, 2.0, 40, undefined, { creep: 0.04 })], ["blue", A([0.2, 3.4, 1.0], [0, 7.74, -7.5], 60, { creep: 0.02 }), true], ["Mayor", view("st", "mayor", 20, 2.2, 36, undefined, { creep: 0.04 })]],
      actors: [ac("st", "mayor", ["angry"], { gesture: "fists", keepFace: true, snaps: [{ word: "screaming?", expr: "angry", hold: 1.2 }] }), ac("st", "dad", ["neutral"], { gesture: "hang", keepFace: true })], props: [...mix([0, 2, 4]), mansion("cyan"), ov("angerVein", "mayor", 1, [{ word: "screaming?" }])], shake: [{ word: "screaming?" }] as never }],
  /* 6 the discovery: the climb, the scrape, the flashlight, the peek into the basement, the switchboard, the ledger, the callback flashback */ [
    { sc: "rf", amb: "elb_roof_night", light: "night", until: { word: "and" }, cuts: [[null, A([-0.6, 0.9, 3.95], [-1.2, 0.45, 2.0], 28, { creep: 0.05 })]],
      actors: [climbLeo(-1.2)], props: [] },
    { sc: "rf", amb: "elb_roof_night", light: "night", until: { word: "Underneath," }, cuts: [[null, view("rf", "leo", 25, 2.8, 26, 1.15, { creep: 0.04, at: [-0.1, 0, -0.05] })], ["paint", A([1.0, 1.3, 1.7], [0.05, 1.3, -0.3], 32, { creep: 0.03 })]],
      actors: [ac("rf", "leo", ["determined"], { at: [-0.1, 0, -0.05], keepFace: true, keys: scrapeKeys(0.0, 2.9) })], props: [lan([0.2, 1.275, -0.4], "paint>scrape", [{ t: -1 }, { t: 0.5 }])] },
    { sc: "rf", amb: "elb_roof_night", light: "night", until: { word: "Through" }, cuts: [[null, A([0.5, 1.35, 0.9], [0.2, 1.3, -0.4], 45, { creep: 0.02 })]],
      actors: [ac("rf", "leo", ["shock"], { at: [-0.5, 0, 0.2], gesture: "hang", keepFace: true })], props: [lan([0.2, 1.275, -0.4], "flash", SHOW)] },
    { sc: "sb", amb: "elb_vault", light: "day", until: { word: "switchboard" }, cuts: [[null, A([-0.2, 1.65, 0.3], [-1.0, 1.85, 2.8], 50, { creep: 0.1 })]],
      actors: [ac("sb", "leo", ["worried"], { at: [-1.9, 0.8, 2.75], walk: { to: [-1.0, 0.8, 2.75], t0: 0.1, t1: 1.1, mode: "walk" }, keepFace: true, keys: [{ t: 0, expr: "scared", gesture: "hang" }, { t: 1.2, d: 0.15, expr: "shock", gesture: "hang" }], impactPop: [{ t: 1.2 }] })], props: [] },
    { sc: "sb", amb: "elb_vault", light: "day", until: { word: "Friday" }, cuts: [[null, A([-1.0, 1.8, 3.0], [-0.3, 1.5, -2.2], 40, { creep: 0.04 })], ["ledger.", A([-1.0, 1.7, 3.0], [0.0, 0.9, -0.5], 40, { creep: 0.04 })]], actors: [] },
    { sc: "sb", amb: "elb_vault", light: "day", until: { word: "The", n: 2 }, cuts: [[null, A([-0.05, 1.75, -0.45], [-0.05, 0.86, -0.55], 42, { creep: 0.02 })]], actors: [], props: [{ id: "answerSheet", variant: "ledger", at: [-0.05, 0.86, -0.55], scale: 1.1, steps: SHOW } as PropS] },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "He" }, cuts: [[null, A([-3.7, 0.7, 0.2], [3.0, 2.8, -2.6], 30, { creep: 0.04 })]], actors: [], props: [...HX.map((x, i) => lan([x, 3.25, -2.75], i % 2 === 0 ? "cyan>red" : "cyan", i % 2 === 0 ? [{ t: -1 }, { t: 0.5 + 0.17 * i }] : SHOW)), mansion("cyan"), veil()] },
    { sc: "sb", amb: "elb_vault", light: "day", cuts: [[null, view("sb", "leo", 0, 2.6, 34, undefined, { at: [-0.3, 0, -1.5] })], ["himself.", A([-0.3, 1.5, -0.9], [-0.3, 1.4, -2.3], 60, { creep: 0.02 })]],
      actors: [ac("sb", "leo", ["suspicious"], { at: [-0.3, 0, -1.5], gesture: "raiseHand", keepFace: true })], props: [] }],
  /* 7 next morning: the Mayor on his balcony */ [
    { sc: "pz", amb: "amb_square", light: "night", cuts: [[null, A([1.0, 1.2, 6.2], [0, 3.2, -2.5], 28, { creep: 0.06 })], ["stood", A([1.3, 4.5, 0.5], [0, 4.7, -2.3], 30, { creep: 0.04 })]],
      actors: [ac("pz", "mayor", ["smile"], { gesture: "wave", keepFace: true }), ac("pz", "c9", ["neutral"], { gesture: "greet", keepFace: true }), ac("pz", "c7", ["smile"], { gesture: "hang", keepFace: true })], props: [lan([0, 7.19, -3.5], "cyan", SHOW)] }],
  /* 8 the Mayor's line from the balcony */ [
    { sc: "pz", amb: "amb_square", light: "night", cuts: [[null, view("pz", "mayor", -20, 3.0, 27, undefined, { creep: 0.04 })], ["Control", A([0.4, 4.6, 0.8], [0, 4.7, -2.4], 28, { creep: 0.03 })]],
      actors: [ac("pz", "mayor", ["smile", "stern", 1.3], { gesture: "present", keepFace: true, snaps: [{ word: "Control", expr: "stern", hold: 1.0 }] })], props: [lan([0, 7.19, -3.5], "cyan", SHOW)] }],
  /* 9 ACT 3 setup: the master switch, every roof back to blue (red to cyan, one by one), the climb, the scrape, the red bulb on the microphone */ [
    { sc: "sb", amb: "elb_vault", light: "day", until: { word: "Every" }, cuts: [[null, A([0.3, 1.6, 0.6], [1.5, 1.1, -1.9], 34, { creep: 0.04 })], ["slammed", view("sb", "leo", -20, 2.2, 45, undefined, { creep: 0.04 })]],
      actors: [ac("sb", "leo", ["determined"], { gesture: "present", keepFace: true, impactPop: [{ word: "slammed" }] })], props: [], shake: [{ word: "slammed" }] as never },
    { sc: "st", amb: "amb_city_day", light: "night", until: { word: "Then" }, cuts: [[null, A([-3.2, 0.9, 0.6], [1.0, 3.0, -2.7], 36, { creep: 0.03 })], ["blue.", A([0.5, 1.4, 4.4], [0, 2.6, -2.8], 26, { creep: 0.04 })]],
      actors: [], props: [...HX.map((x, i) => lan([x, 3.25, -2.75], "red>cyan", [{ t: -1 }, { t: 0.7 + 0.2 * i }])), mansion("cyan")] },
    { sc: "rf", amb: "elb_roof_night", light: "night", until: { word: "scraped" }, cuts: [[null, A([-0.6, 0.9, 3.95], [-1.2, 0.45, 2.0], 28, { creep: 0.05 })]],
      actors: [climbLeo(-1.2)], props: [] },
    { sc: "rf", amb: "elb_roof_night", light: "night", cuts: [[null, view("rf", "leo", 25, 2.8, 26, 1.15, { creep: 0.04, at: [-0.1, 0, -0.05] })], ["wired", A([1.0, 1.3, 1.7], [0.05, 1.3, -0.3], 32, { creep: 0.03 })]],
      actors: [ac("rf", "leo", ["determined"], { at: [-0.1, 0, -0.05], keepFace: true, keys: scrapeKeys(0.0, 2.3, { gesture: "holdProp", hold: "redBulb" }) })], props: [lan([0.2, 1.275, -0.4], "paint>scrape>red", [{ t: -1 }, { t: 0.4 }, { word: "red" }])] }],
  /* 10-13 the climax: the mic, the shout, the lantern blazing red, the 1.5 s silence */ [
    { sc: "pz", amb: "amb_square", light: "night", cuts: [[null, A([-1.0, 4.4, 0.6], [0, 4.7, -2.4], 30, { creep: 0.04 })], ["grabbed", A([0.0, 4.5, 0.6], [0, 4.5, -2.2], 28, { creep: 0.03 })]],
      actors: [ac("pz", "mayor", ["stern", "angry", 1.5], { gesture: "holdProp", keepFace: true })], props: [lan([0, 7.19, -3.5], "cyan", SHOW)] }],
  [{ sc: "pz", amb: "amb_square", light: "night", cuts: [[null, A([0.0, 4.9, -0.2], [0, 4.8, -2.4], 50, { creep: 0.02 })]], actors: [ac("pz", "mayor", ["angry"], { gesture: "holdProp", keepFace: true })], props: [lan([0, 7.19, -3.5], "cyan", SHOW), ov("angerVein", "mayor", 1, SHOW)], shake: [{ word: "SWITCHES?!" }] as never }],
  [{ sc: "pz", amb: "amb_square", light: "night", cuts: [[null, A([0.5, 1.3, 5.8], [0, 6.0, -3.4], 26, { creep: 0.04 })], ["red.", A([0, 5.0, 3.0], [0, 7.2, -3.5], 55, { creep: 0.03 }), true]],
    actors: [], props: [lan([0, 7.19, -3.5], "cyan>red", [{ t: -1 }, { word: "And" }])], shake: [{ word: "And" }] as never }],
  [{ sc: "pz", amb: "amb_square", light: "night", cuts: [[null, A([-1.3, 4.7, 1.6], [0, 4.6, -2.4], 24, { creep: 0.02 })], ["town", A([0, 1.4, 5.8], [0, 1.5, 1.5], 30, { creep: 0.04 })]],
    actors: [ac("pz", "mayor", ["shock"], { gesture: "shockArmsOut", keepFace: true }), ac("pz", "c7", ["shock"], { gesture: "point", keepFace: true }), ac("pz", "c8", ["angry"], { gesture: "point", keepFace: true }), ac("pz", "c9", ["angry"], { gesture: "point", keepFace: true })], props: [lan([0, 7.19, -3.5], "red", SHOW)] }],
  /* 14 the payoff, in golden light: the town marches up the steps, the vault, the smashed switchboard, Dad laughing for real */ [
    { sc: "pz", amb: "amb_square", light: "interior", until: { word: "The" }, cuts: [[null, A([0.5, 1.3, 6.0], [0, 4.8, -3.0], 24, { creep: 0.05 })]],
      actors: [ac("pz", "c7", ["smile"], { gesture: "crossArms", keepFace: true }), ac("pz", "c8", ["smile"], { gesture: "crossArms", keepFace: true }), ac("pz", "c9", ["stern"], { gesture: "crossArms", keepFace: true })], props: [lan([0, 7.19, -3.5], "red", SHOW)] },
    { sc: "pz", amb: "amb_square", light: "interior", until: { word: "give" }, cuts: [[null, A([0.0, 2.4, -2.7], [0, -0.1, 2.6], 20, { creep: 0.03 })], ["marched", A([0.0, 2.6, -2.4], [0, -0.2, 2.2], 18, { creep: 0.03 })]],
      actors: [march("c1", -0.45, 3.6, 1, 2.1, "cheer"), march("c2", 0.45, 3.6, 1, 2.1), march("c3", -0.3, 4.0, 0, 2.3), march("c4", 0.3, 4.0, 0, 2.3), march("c5", -0.62, 4.4, 0, 2.5), march("c6", 0.62, 4.4, 0, 2.5), march("c8", 0, 4.8, 0, 2.6)], props: [lan([0, 7.19, -3.5], "red", SHOW)], shake: [{ word: "marched" }] as never },
    { sc: "pz", amb: "amb_square", light: "interior", until: { word: "By" }, cuts: [[null, A([3.4, 1.2, 4.8], [0, 1.0, -0.3], 26, { creep: 0.05 })], ["coin", A([-1.2, 2.8, 1.8], [0.0, 1.3, -1.4], 30, { creep: 0.04 })], ["vault.", A([0.5, 1.8, 1.4], [-0.1, 1.4, -1.2], 24, { creep: 0.02 })]],
      actors: [ac("pz", "mayorD", ["pained"], { at: [0.0, 0.75, -1.15], gesture: "holdProp", hold: "cashBundle", keepFace: true }), ac("pz", "dad", ["relief"], { at: [-0.8, 0.75, -1.0], gesture: "handoff", keepFace: true }), ac("pz", "c1", ["angry"], { gesture: "point", keepFace: true }), ac("pz", "c2", ["angry"], { gesture: "point", keepFace: true }), ac("pz", "c3", ["angry"], { gesture: "point", keepFace: true }), ac("pz", "c4", ["angry"], { gesture: "point", keepFace: true })], props: [lan([0, 7.19, -3.5], "red", SHOW)] },
    { sc: "sb", amb: "elb_vault", light: "interior", until: { word: "and", n: 2 }, cuts: [[null, A([-0.3, 1.3, 1.4], [-0.3, 1.0, -2.1], 26, { creep: 0.03 })], ["switchboard", A([1.1, 1.5, 0.9], [-0.2, 1.0, -2.1], 26, { creep: 0.03 })]],
      actors: [ac("sb", "leo", ["angry"], { at: [-0.6, 0, -1.75], keepFace: true, keys: [{ t: 0, expr: "angry", gesture: "raiseHand", hold: "hammer" }, { t: 0.55, d: 0.1, expr: "angry", gesture: "point", hold: "hammer" }, { t: 0.85, d: 0.12, expr: "angry", gesture: "raiseHand", hold: "hammer" }, { t: 1.3, d: 0.1, expr: "angry", gesture: "point", hold: "hammer" }, { t: 1.6, d: 0.12, expr: "angry", gesture: "raiseHand", hold: "hammer" }, { t: 2.1, d: 0.1, expr: "angry", gesture: "point", hold: "hammer" }, { t: 2.6, d: 0.3, expr: "relief", gesture: "hang", hold: null }], impactPop: [{ t: 0.55 }, { t: 1.3 }, { t: 2.1 }] })],
      props: [{ id: "sparkBurst", at: [-0.1, 0.95, -2.0], scale: 1, steps: [{ t: 0.55 }, { t: 1.3 }, { t: 2.1 }] } as PropS, { id: "panelSmash", at: [-0.1, 0.95, -2.13], scale: 1, steps: [{ t: 0.55 }, { t: 1.3 }, { t: 2.1 }] } as PropS, { id: "streetProp", variant: "smash", at: [-0.1, 0.0, -1.7], scale: 1, steps: [{ t: 2.1 }] } as PropS], shake: [0.55, 1.3, 2.1] as never },
    { sc: "bk", amb: "amb_square", light: "interior", cuts: [[null, A([1.0, 1.4, 3.6], [0.85, 1.3, -0.3], 32, { creep: 0.04 })], ["fake", A([0.6, 1.3, 2.6], [0.85, 1.35, -0.3], 45, { creep: 0.03 })]],
      actors: [ac("bk", "dadF", ["laugh"], { gesture: "holdProp", hold: "coffeeMugHeld", keepFace: true }), ac("bk", "leoF", ["laugh"], { gesture: "hang", keepFace: true })], props: [lan([-0.4, 4.27, -2.1], "cyan", SHOW)] }],
];
/** is a world point in frame in any of the shot's cameras (props that are never in frame are errors) */
const inView = (pt: V, cuts: Cut[]) => cuts.some(([, cam]) => {
  const c = cam as unknown as { pos: V; look: V; fov: number }, f: V = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(...f) || 1, fn: V = [f[0] / fl, f[1] / fl, f[2] / fl];
  const r0: V = [fn[2], 0, -fn[0]], rl = Math.hypot(...r0) || 1, r: V = [r0[0] / rl, 0, r0[2] / rl], u: V = [r[1] * fn[2] - r[2] * fn[1], r[2] * fn[0] - r[0] * fn[2], r[0] * fn[1] - r[1] * fn[0]], d: V = [pt[0] - c.pos[0], pt[1] - c.pos[1], pt[2] - c.pos[2]];
  const z = d[0] * fn[0] + d[1] * fn[1] + d[2] * fn[2], tH = Math.tan((c.fov * Math.PI) / 360); if (z < 0.05) return false;
  const x = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / (z * tH * 0.5625), y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / (z * tH);
  return Math.abs(x) < 1.0 && Math.abs(y) < 1.0;
});
const beatsOf = (cuts: Cut[]) => cuts.length < 2 ? {} : { cams: cuts.map(([wd, cam, sw, gl], j) => (j === 0 ? { t: 0, ...cam, blockOk: true } : { word: wd!.split("#")[0], n: Number(wd!.split("#")[1] ?? 1), ...cam, ...(sw ? { swoop: 0.3 } : gl ? { glide: gl } : { cut: true }), blockOk: true })) } as { cams: NonNullable<Storyboard["shots"][number]["cams"]> };
const tokIdx = (text: string, word: string, n = 1) => { const toks = text.split(/\s+/).map(norm), key = norm(word); const ex = toks.map((t, i) => (t === key ? i : -1)).filter((i) => i >= 0); const pre = toks.map((t, i) => (t.startsWith(key) ? i : -1)).filter((i) => i >= 0); return (ex.length >= n ? ex : pre)[n - 1] ?? 0; };
const shotsOf = () => S.flatMap(([w0, text, snd, ex6], i) => {
  const segs = SEGS[i], toks = text.split(/\s+/).filter(Boolean), starts = segs.map((_, j) => (j === 0 ? 0 : tokIdx(text, segs[j - 1].until!.word, segs[j - 1].until!.n ?? 1)));
  return segs.map((sg, j) => {
    const from = starts[j], to = j + 1 < segs.length ? starts[j + 1] : toks.length, slice = toks.slice(from, to).join(" ");
    const mine = (snd ?? []).flatMap(([word, n, name, gain, delay]) => {
      const key = norm(word), nt = toks.map(norm), ex = nt.map((t, q) => (t === key ? q : -1)).filter((q) => q >= 0), pre = nt.map((t, q) => (t.startsWith(key) ? q : -1)).filter((q) => q >= 0), L = ex.length >= n ? ex : pre, k = L[n - 1] ?? 0;
      if (k < from || k >= to) return [];
      return [{ word, n: L.filter((q) => q >= from && q <= k).length, name, ...(gain ? { gain } : {}), ...(delay ? { delay } : {}) }];
    });
    const last = j === segs.length - 1, sl = slice.split(/\s+/).map(norm), pz = (ex6?.pauses ?? []).filter((q) => sl.includes(norm(q.after))), say = { text: slice, who: w0, ...(j === 0 && GAP[i + 1] ? { gap: GAP[i + 1] } : {}), ...(ex6?.voice ? { voice: ex6.voice } : {}), ...(j === 0 && ex6?.context ? { context: ex6.context } : {}), ...(pz.length ? { pauses: pz } : {}) } as Line;
    return { set: SETLIGHT[sg.sc], light: sg.light ?? "day", ambience: sg.amb, camera: sg.cuts[0][1], ...beatsOf(sg.cuts), say, hold: last ? 0.05 : 0, props: (sg.props ?? []).filter((q) => !(q as { at?: V }).at || (q as { hover?: unknown }).hover || q.id === "answerSheet" || q.id === "freezeTint" || inView((q.id === "garbageTruck" ? [(q as { at: V }).at[0], (q as { at: V }).at[1] + 1.3, (q as { at: V }).at[2]] : (q as { at: V }).at) as V, sg.cuts)), actors: sg.actors, ...(mine.length ? { sfx: mine } : {}), ...(sg.shake ? { shake: sg.shake } : {}), ...(sg.shot ?? {}), note: `${w0}: ${slice}` } as Storyboard["shots"][number];
  });
});

export const MOOD_RING_ROOFS: Storyboard = {
  id: "ep07-mood-ring-roofs", title: "The Mood-Ring Roofs",
  cast: { leo: "leoHood", leoF: "leoHood", dad: "dad", dadF: "dad", mayor: "mayor", mayorD: "mayor", nb: "neighbour", kid: "kidA", res: "mrsLee", p1: "officer", p2: "officer", c1: "gran", c2: "mark", c3: "kidD", c4: "kidF", c5: "carol", c6: "neighbour", c7: "mrsLee", c8: "rachel", c9: "coach" },
  voice: "leoSarc", voices: { leo: "leoSarc", mayor: "animPrincipal" }, narration: "continuous",
  captionStyle: "viral", captionKeys: ["red", "blue", "five", "fine", "tea", "lantern", "switches", "paint", "friday", "quota", "smile"],
  // Act 1 (0-40 s): Morning Mood's storybook bounce; Act 2 (40-115 s): "Cry" (instrumental) as the tense, sneaky pulse; at the red flash a 1.5 s dead silence; then Morning Mood's sunrise (from 0:42 of the file) swells back for the golden-hour payoff
  music: { file: "morning-mood", gain: 0, layers: [{ file: "cry-instrumental", from: 40.1, to: 115.2, fade: 1.2, gain: 0 }], cuts: [{ at: 115.2, resume: 118.9, jump: 42, swell: 1.2 }] },
  memeSfxUntil: 40.6,
  crowdSfx: false, wordSfxMap: { lie: null, six: null, seven: null, hit: null, sorry: null, red: null, blue: null },
  engine: 4, engine45: true, cleanLook: true, motionBlur: true, controlledBlur: true,
  springWords: ["red", "blue", "Click!", "WHO", "smashed,"],
  blurIn: { dur: 0.45, px: 14 },
  glitch: [{ word: "Click!" }, { word: "That" }],
  clarity: {
    premise: "In a town where every roof has a lantern that glows cyan when you are calm and red when you are angry (a $500 fine, or $50 Calm-Down Tea to turn it back), Leo sees that the Mayor's lantern stays cyan while he screams, discovers the Mayor flips the lanterns from a basement switchboard to meet a $6,000 Friday quota, and traps him with a red bulb on his own microphone.",
    facts: [
      { fact: "every roof has a glowing lantern", said: "Every roof in town has a glowing lantern" },
      { fact: "nobody may get mad", said: "nobody here is allowed to get mad" },
      { fact: "anger turns it red and costs $500", said: "Get angry, it turns red, and you owe the Mayor five hundred dollars" },
      { fact: "the Mayor's Calm-Down Tea turns it back", said: "buying the Mayor's... fifty-dollar Calm-Down Tea" },
      { fact: "Dad is banned from the lanterns", said: "even he's banned from the lanterns" },
      { fact: "the Mayor's lantern stays cyan", said: "I was watching his mansion roof" },
      { fact: "a calm Mayor means a fake red light", said: "how is it still blue when the Mayor is screaming? This isn't normal" },
      { fact: "the Friday quota", said: "Friday quota: twelve red roofs, six thousand dollars" },
      { fact: "the lanterns never read moods", said: "The lanterns never read our moods" },
      { fact: "the Mayor flips them himself", said: "He flipped the switches himself" },
      { fact: "the red bulb is wired to his microphone", said: "wired a red bulb to his microphone" },
    ],
  },
  shots: shotsOf(),
};

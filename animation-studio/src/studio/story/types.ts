// The storyboard format (stage 1E): a whole short as plain, JSON-compatible data. Claude (or a future script) writes a
// storyboard; story/compile.ts turns it into a film with the studio library. Times are in seconds.
import type { Act, Expr, Gesture, Mode } from "../characters/figure";
import type { LightName } from "../scene/environment";
import type { ShotSize } from "../camera/framing";
import type { FxKind } from "../fx/effects";
import type { DiagramKind } from "../fx/diagrams";
import type { Era } from "../characters/cast";
import type { Mood, Ambience, SfxName } from "../sound/catalog";
import type { CrowdSpec } from "./crowd";

export type V3 = [number, number, number];
/** a cast member: a lead from the library ("milo", "juno", "junoOut", "gus") or a crowd extra */
export type CastRef = string | { extra: number; era?: Era };
/** where: a set's named mark ("a", "sofa", "kerb"...), or explicit [x, floorY, z] */
export type Where = string | V3;

/** a camera beat inside a shot, on a word: a new framing. Default: a hard cut. glide = seconds to move there from the
 *  previous framing; whip = a 6-frame whip pan; rack = only the focus moves; fly = part of one continuous flight: the
 *  camera travels without stopping from the previous framing through every consecutive fly beat, ARRIVING at each on
 *  its word (a reveal, a fly-over, a pull-back) */
/** blockOk: scenery deliberately fills part of the frame on this beat (a wall edge splitting the picture in two): the
 *  camera clearance check (story/clearance.ts) doesn't report the line of sight as blocked */
/** swoop: a fast eased move to this framing (seconds, default 0.33): most of the travel early, a slight overshoot and
 *  a sideways arc, landing sharp: for rushing into a macro insert on the word that names the object, and out again */
export type CameraBeat = CameraSpec & When & { cut?: boolean; glide?: number; whip?: boolean; rack?: boolean; fly?: boolean; blockOk?: boolean; swoop?: number | true };
export type CameraSpec =
  | { move: "view"; view: string }                                                                // a set's designed view by name
  | { move: "establish"; view: string }
  | { move: "frame"; on: string[]; size?: ShotSize; from?: number; height?: number; roll?: number; fov?: number; cInf?: number }   // fov / cInf: Engine 4 lens (engine4/camera.ts fovMm, blurMm)
  | { move: "truck"; on: string[]; dist: number; size?: ShotSize; from?: number; height?: number; fov?: number; cInf?: number }   // slides sideways dist metres, keeping the subject framed
  | { move: "pushIn" | "pullOut"; on: string[]; size?: ShotSize; to?: ShotSize; from?: number; height?: number }
  | { move: "closeUp"; on: string; from?: number; punch?: boolean; fov?: number; cInf?: number; top?: number }
  | { move: "lowHero"; on: string; from?: number }
  | { move: "highAngle"; on: string[]; from?: number }
  | { move: "overShoulder"; over: string; at: string; side?: -1 | 1 }
  | { move: "orbit"; on: string[]; fromDeg: [number, number]; size?: ShotSize; height?: number }
  | { move: "crane"; on: string[]; heights: [number, number]; size?: ShotSize; from?: number }
  | { move: "dutch"; on: string[]; size?: ShotSize; from?: number; roll?: number }
  | { move: "follow"; on: string; size?: ShotSize; from?: number; height?: number }           // tracks a walking / running actor
  /** a detail: a prop ("treasureChest"), an actor's face / hands / held item ("qm.hands", "milo.face", "gus.held"),
   *  filling most of the frame; size close (default) or extreme */
  | { move: "insert"; on: string; size?: ShotSize | "macro"; from?: number; height?: number; push?: number }
  /** a point of view: from an actor's eyes toward another actor, a prop or a part ("milo.hands") */
  | { move: "pov"; from: string; at: string }
  /** an authored camera position in set coordinates: the start or a waypoint of a flight (an aerial over the set) */
  /** at: a hand-placed camera. Opt-in (the cartoon-short look, 22 Nov 2026): blur = background lens blur in px at
   *  1080 wide (close-ups 12-14, medium 10, wide 0), focused on `look`; creep = how much closer the camera drifts over
   *  the shot (default 0.04; 0.06-0.1 = a hold that is never frozen); roll = a tilt in degrees (4-5 on tense shots) */
  | { move: "at"; pos: V3; look: V3; fov?: number; blur?: number; creep?: number; roll?: number };

/** when something happens: t seconds after the shot starts, or on a spoken word of this shot's lines
 *  (word: "catches" lands 2 frames before that word; "yawn" also matches "yawning"; n = which occurrence, from 1) */
export type When = { t: number; word?: undefined } | { word: string; n?: number; t?: undefined };
export type WordRef = { word: string; n?: number };
/** a change during the shot (expression swaps hide behind an automatic blink) */
/** look: an eye glance without a gesture (Video 04: a sideways glance before a lie is a joke with no words); it holds
 *  until the next glance, "camera" looks back */
export type Glance = "left" | "right" | "up" | "down" | "camera";
export type Beat = When & { act?: Act; face?: Expr; gesture?: Gesture; /** pick up / swap an item; null = put it away */ hold?: string | null; look?: Glance };
/** a spoken line. who: "narrator" (voice-over, default) or a cast key (that actor's mouth moves with the words).
 *  voice: a preset from voice/voices.ts (default: storyboard.voices[who], then storyboard.voice, then the narrator).
 *  gap: extra pause before the line, seconds
 *  pauses: extra silence INSIDE the line, after a word (Video 04 timing pass): the generated audio is cut in the natural
 *  gap after that word and the rest is placed s seconds later. The words, voice and audio are unchanged (no regeneration);
 *  captions and mouths follow the shifted word timings. after: the word (as spoken, punctuation ignored); n: its
 *  occurrence in the line (default 1); cut: where in that silence to cut, 0 = right after the word, 1 = just before the
 *  next (default 0.5; move it off a breath so the breath stays whole) */
export type LinePause = { after: string; n?: number; s: number; cut?: number };
/** context (optional): the words spoken just before / after the line, sent to the voice model so it delivers the line
 *  as part of that moment (a surprised "thirty-one?" right after a count); not spoken and not captioned. Lines
 *  without it keep their exact cache keys */
export type LineContext = { before?: string; after?: string };
/** sub (What Ollie Says at 3 A.M.): a translated subtitle shown for the whole line INSTEAD of its word captions (a line
 *  spoken in another language); "" shows nothing (the viewer isn't meant to understand yet). Not sent to the voice */
/** Engine 4: a hard cut of a recorded score to dead silence at a spoken word (or a time in seconds), optionally with a low sub-bass hit on the cut and
 *  the score coming back at `resume` (omit = silent to the end) */
export type MusicCut = { at: WordRef | number; resume?: WordRef | number; sub?: boolean;
  /** the score comes back from this second of its file (not where it would have been): e.g. Morning Mood's sunrise climax on the buzzer-beater */
  jump?: number;
  /** the score swells back in over this many seconds (from a quarter of its level) instead of a 15 ms fade */
  swell?: number };
/** a second recorded track laid over the score for a span (the sad piano under the return and the climax); the score is muted for the span */
export type MusicLayer = { file: string; from: WordRef | number; to: WordRef | number; fade?: number; gain?: number };
export type Line = { /** a dialogue punchline: the music ducks 8 dB under the whole line (Engine 4) */ punch?: boolean; text: string; who?: string; voice?: string; gap?: number; pauses?: LinePause[]; context?: LineContext; sub?: string };
export type ActorSpec = {
  who: string;                // key into storyboard.cast
  at: Where;
  act?: Act; face?: Expr; gesture?: Gesture; mode?: Mode;
  /** Engine 4 (Episode 3): draw this actor in profile in a body pose the front rig cannot do: "plank" (push-ups), "hang" (a pull-up bar in the card) or "kneel"; the move's `bend` drives it */
  sideMode?: "plank" | "hang" | "kneel";
  /** "camera", "toward:<who>", or -1 | 0 | 1. Default: toward the nearest other actor in the shot */
  facing?: "camera" | `toward:${string}` | -1 | 0 | 1;
  back?: boolean;             // seen from behind (the near actor in an over-the-shoulder)
  hold?: string;              // a hand-held item (characters/items.ts), e.g. "map", "book", "telescope"
  beats?: Beat[];
  /** Engine 4 acting (storyboard `engine: 4` only): 2-3 keyframed expressive poses per shot (lean, slump, turn, head tilt, eyebrows, glance, face, gesture, held
   *  item), eased with a snappy overshoot and squash-and-stretch (characters/acting.ts e4Track). Seconds into the shot */
  keys?: import("../characters/acting").E4Key[];
  /** Engine 4 basketball moves (engine4/motion.ts): a crossover, a pull-up (or an off-balance brick), a dunk, a whip pass, a catch, shaking a hand out. Each drives the torso tilt, the arms, the jump arc and glide, and the squash together on easeOutQuad / easeInOutCubic / easeOutBack curves */
  play?: import("../engine4/motion").PlayMove[];
  /** Engine 4.5: word-anchored mid-line face snaps ({ word, expr, brow, look, hold }); the snapped face stays while the mouth talks */
  snaps?: import("../engine4/e45").ExprSnap[];
  /** Engine 4.5 clean look: a 0.18 s squash and stretch on a reaction or weight jump, at each time / word (`impactPop`) */
  impactPop?: import("../engine4/motion").When2[];
  /** Engine 4.5 clean look: the body sinks gradually to `to` (0..1.2) over `dur` s with a strain tremble when heavy (`weightSlump`). A weight badge (freezeTimer variant W<n>) on this actor drives both automatically */
  weightSlump?: import("../engine4/e45").SlumpKey[];
  /** Engine 4.5: the actor is deliberately off its surface (frozen mid-air): true = the whole shot, or [{ from, to }] shot seconds; the contact check skips it and its contact shadow is pinned to the surface top below */
  airborne?: boolean | { from?: number; to?: number }[];
  /** Engine 4.5: frozen in time (true = the whole shot, or [{ from, to }] shot seconds): no idle sway, no blink, no springPop, no dialogue bob */
  frozen?: boolean | { from?: number; to?: number }[];
  /** Engine 4: the body size over the shot (a grow or shrink pop): [{ word | t, to: 1.4, dur }] eased with overshoot; default 1 */
  size?: import("../engine4/motion").SizeKey[];
  talk?: [number, number][];  // speaking spans without audio (mouth + talking hands); voiced lines set this themselves
  nod?: (number | WordRef)[];  // nod start times (or words)
  shake?: (number | WordRef)[]; // head-shake start times (or words)
  idle?: number;              // idle life amount (default 1, 0 = still)
  /** false = never blinks (eyes held open: a sleepwalker, What Ollie Says at 3 A.M.); default true */
  blink?: boolean;
  /** true = while speaking only the mouth moves: the eyes and brows stay those of `face` (a sleepwalker's fixed
   *  stare, a sleeper's shut eyes, grief; What Ollie Says at 3 A.M.); default false (the talking face) */
  keepFace?: boolean;
  /** with keepFace: the talking mouth is turned down (talk_sad), so grief or fear never reads as a smile while the
   *  actor speaks (What Ollie Says Part 2); default false (the ordinary talking mouths) */
  sadTalk?: boolean;
  /** walk (or run) in profile from `at` to `to`, between t0 and t1 seconds (or from / until spoken words) */
  walk?: { to: Where; t0: number; t1: number; mode?: "walk" | "run" | "ride"; from?: WordRef; until?: WordRef;
    /** stairs (Video 06): the foot contacts between `at` and `to` (one per stride half, e.g. the middle of every second
     *  tread), visited in turn at an even cadence with a small hop between, instead of a straight slope; the legs'
     *  stride is timed so a foot lands on each */
    footfalls?: V3[];
    /** "back" | "front": drawn with the front / back rig in its stride (seen from behind or in front: running away
     *  from or toward the camera) instead of the side-on walk card */
    view?: "back" | "front" };
  /** the "tickle" gesture reaches for this actor: the hands land on their flank, wherever they stand */
  reach?: string;
  /** timed body motion on top of the acting: squirm (wriggling with laughter), stagger (nearly falls over, away from
   *  `away` or to `dir`), hop (a little jump), recoil (pulls back). dur in seconds */
  moves?: Move[];
  /** the "operate" gesture's control hand strokes at hz from the given moment (a robot can follow it: PropSpec.drive) */
  drive?: When & { hz?: number };
  /** set by the engine, not written by hand: a crowd extra (shot `crowd`) */
  crowd?: boolean;
  /** set by the narration timing (story/timing.ts), not written by hand: this actor's spoken words, seconds into the shot */
  speech?: { w: string; t0: number; t1: number }[];
};
/** place: "side" (beside the presenter, default) or "above" (over their head: the 9:16 frame stacks the diagram on top
 *  and the presenter below, so both read on a phone) */
export type DiagramSpec = { kind: DiagramKind; with: string; side?: -1 | 1; size?: number; place?: "side" | "above"; steps?: When[];
  /** set by the engine (story/timing.ts), not written by hand: for place "above", the panel's lower edge height in
   *  metres: 0.14 m over the presenter's crown (1.94 m for Juno), so a short presenter isn't left far below it */
  base?: number };
export type MoveKind = "squirm" | "stagger" | "hop" | "recoil";
export type Move = When & { kind: MoveKind; dur?: number; away?: string; dir?: -1 | 1; amount?: number };
export type FxSpec = When & { kind: FxKind; on: string; life?: number; side?: -1 | 1 };
/** a story prop. Animated props (a registry entry with a rig, e.g. robotArm) can reach for an actor's open hand
 *  (follow) and replay an actor's control strokes (drive), late by `delay` seconds, changed at moments */
export type PropSpec = { id: string; at: Where; yaw?: number; scale?: number; variant?: string; offset?: [number, number];
  follow?: { who: string };
  /** Engine 4: the prop floats over this actor's head (lift metres above the crown, along the body's own up: a headstand turns it with the head) */
  hover?: { who: string; lift?: number; side?: -1 | 1; /** Engine 4.5: "head" anchors to the head (centre, with its radius), not the crown */ part?: "head" | "feet" };
  /** a stepped prop (a registry entry with `steps`, e.g. lootPiles): each step plays on its word, in order */
  steps?: When[];
  drive?: { who: string; delay?: number; changes?: (When & { delay: number })[] };
  /** a prop that travels with an actor (Video 04): placed at the actor's position every frame, turned to their walk
   *  direction, `behind` metres back along it (a dog chasing a runner) and `offset` [x, z] metres in the actor's own
   *  frame (x right, z forward; the seat of a car its rider sits in). Needs a rig (registry); the rig gets the travelled
   *  distance and speed for wheels and legs */
  track?: { who: string; behind?: number; offset?: [number, number] };
  /** Engine 4 game ball (id "gameBall"): the plan of where the ball is - held in a hand, dribbled, in flight, dropping through the net (engine4/motion.ts BallSeg). The variant is the rim centre "x,y,z" (the net ripples there) */
  ball?: import("../engine4/motion").BallSeg[] };
/** an explicit sound cue (automatic cues already cover effects, transitions, kicks, jumps, falls and footsteps).
 *  on = an actor (the sound is panned to where they are on screen); gain in dB on top of the kind's default level */
export type SfxSpec = When & { name: SfxName | (string & {}); on?: string; gain?: number; /** seconds after the cue time (a sound with a voice in it plays AFTER the word, not over it) */ delay?: number };
export type ShotSpec = {
  /** seconds. With narration the shot lasts as long as its lines (+ hold); dur is then a minimum and may be left out */
  dur?: number;
  /** split shot: this shot ends ON this word of its line (a cut or transition mid-sentence); the next shot carries on
   *  with the same line and must have `cont: true` */
  until?: WordRef;
  /** camera micro-shakes (seconds into the shot, or on a word) WITHOUT the impact sound that `kicks` add (a dunk, a clank) */
  shake?: (number | WordRef)[];
  /** this shot continues the previous shot's line (which ended with `until`): no new narration, its word anchors are
   *  the rest of that line, and it may be another set (an environment transition mid-sentence) */
  cont?: boolean;
  /** camera beats after the opening `camera`: on words (or seconds), each a new set-up. cut (default) = a hard cut;
   *  glide = a move from the previous framing over `dur` seconds; whip = a fast 0.2 s pan; rack = only the focus
   *  moves (to the new subject) */
  cams?: CameraBeat[];
  /** what is said over this shot (lines follow on from the previous shot's without dead air) */
  say?: string | Line | (string | Line)[];
  /** seconds held after this shot's last word (default 0.2; 0.45 on the last shot) */
  hold?: number;
  set: string;
  light?: LightName;          // default: the set's first light
  camera: CameraSpec;
  transition?: "cut" | "fade" | "flash" | "dip" | "zoom" | "whip" | "dissolve"; // dissolve (opt-in, STUDY.md): a 5-frame crossfade // into this shot (zoom: through the outgoing subject into this shot; whip: a fast pan)
  actors: ActorSpec[];
  fx?: FxSpec[];
  kicks?: (number | WordRef)[]; // impact shakes (seconds into the shot, or on a word)
  /** music mood from this shot on (starts a new music section, crossfaded) */
  mood?: Mood;
  /** ambience bed for this shot (default: from the set and light); false = none */
  ambience?: Ambience | false;
  /** extra sound cues */
  sfx?: SfxSpec[];
  /** a time / place card typed out at the top of the shot (The Empty Seat v3), e.g. { text: "THREE WEEKS EARLIER", sub: "MONDAY 7:52 AM · BUS 9" } */
  /** instant (opt-in, the owner's format system: a two-line banner on frame 0.00): shown whole from the shot's first
   *  frame instead of typed out */
  title?: { text: string; sub?: string; instant?: boolean };
  /** story props in this shot (see props/registry.ts): at a mark or [x, y, z]; yaw in degrees; scale; variant name;
   *  offset [dx, dz] metres from the mark */
  props?: PropSpec[];
  /** an explainer diagram (fx/diagrams.ts) beside the presenter `with`, on their screen side `side` (default: right):
   *  steps land on words. Name "diagram" in the camera's `on` list to frame it with the presenter */
  diagram?: DiagramSpec;
  /** background extras on clear floor behind the cast: { count, era?, around?, radius?, acts?, seed? } */
  crowd?: CrowdSpec;
  note?: string;              // what the shot is for (script line), ignored by the engine
};
/** The storytelling gate (productions/research/storytelling-system.md): the one-sentence premise, and every fact a
 *  viewer who knows nothing must understand, each with the exact words (a phrase from a spoken line) that say it. The
 *  validator fails a fact that is never said aloud: showing it is not enough. */
export type StoryClarity = { premise: string; facts: { fact: string; said: string }[] };
export type Storyboard = {
  id: string; title?: string; cast: Record<string, CastRef>; shots: ShotSpec[];
  /** voice preset for every line (default: the channel narrator, voice/voices.ts NARRATOR) */
  voice?: string;
  /** per-speaker voice presets, e.g. { gus: "bill" } (default: `voice`) */
  voices?: Record<string, string>;
  /** word-by-word captions (default true) */
  captions?: boolean;
  /** opt-in caption style (STUDY.md): "short" = 1-2 words at a time, centred 70 % down, ~58 px tall; translated /
   *  tagged lines (`sub`) are split into word chunks too instead of one long line */
  /** Engine 4 viral captions: shot indices whose captions sit in the upper third (27 %) because a head is on the floor in frame; every other shot keeps 72 % */
  captionHigh?: number[];
  /** Engine 4 opt-in intro: the first `dur` seconds of the world un-blur from `px` pixels of blur to sharp (easeOutQuad); captions and UI stay crisp */
  blurIn?: { dur: number; px: number } | false;   // Engine 4.5 cleanLook: on by default ({ dur 0.45, px 12 } and a low thud at 0:00); `false` switches the opening signature off
  /** Engine 4 opt-in act-shift cuts: on the n-th time `word` is spoken, a 3-frame white flash with an RGB split on the picture (the captions stay crisp) */
  glitch?: { word: string; n?: number }[];
  captionStyle?: "short" | "viral";
  /** Engine 4: words the viral captions highlight in a pop colour (besides the lexicon's key nouns) */
  captionKeys?: string[];
  /** Engine 4: false = no automatic word-level SFX from the lexicon (sound/lexicon.ts); explicit `sfx` cues still play */
  wordSfx?: boolean;
  /** Engine 4: this story's own word -> sound entries on top of the lexicon (sound/lexicon.ts); null removes a word's sound */
  wordSfxMap?: Record<string, { sfx?: string; major?: boolean; gain_db?: number; lead?: number } | null>;
  /** Engine 4: "continuous" = ONE narration track for the whole film (every narrator line is a slice of it; the cuts fall on its words; `pauses` add the beats) */
  narration?: "continuous";
  /** Engine 4: true allows crowd / stadium sounds (default false: an intimate film plays only grounded room, comedy and tension sounds) */
  crowdSfx?: boolean;
  /** opt-in (STUDY.md "never still"): every placed camera keeps pushing in, at least 12 % of the distance over its beat
   *  (~0.2 %/frame), so no shot holds a frozen frame */
  alive?: boolean;
  /** the storytelling gate: the premise and every fact the viewer must be TOLD (required for new productions) */
  clarity?: StoryClarity;
  /** caption colour per speaker or per voice preset (The Empty Seat v2: voiced scenes; voice-over lines are spoken by
   *  "narrator" in a character's preset), e.g. { hale: "#f2c94c", esPriya: "#ff9ec7" }; default white */
  captionColors?: Record<string, string>;
  /** testing only: false switches gesture easing off (the validator then reports the arm snaps) */
  ease?: boolean;
  /** background music: a mood, { mood, gain } (dB), a recorded score { file, gain, duck } (sound/samples/music/<file>.mp3,
   *  written to this film's timings, from 0 s; duck = the dip under words in dB, default -3; curve = [seconds, dB]
   *  points, linear between: the score's silences and swells), or false for none. Default: chosen from the story's acting */
  music?: Mood | { mood: Mood; gain?: number } | { file: string; gain?: number; duck?: number; curve?: [number, number][]; cuts?: MusicCut[]; layers?: MusicLayer[] } | false;
  /** Engine 4.5 (Episode 7 onward): no meme / cartoon MyInstants clip may play after this many seconds (the planner throws); foley-like clips (`goofy: false` in the pack registry) are allowed */
  memeSfxUntil?: number;
  /** the music drops out after this spoken word (a beat of silence before the punchline): the bed fades out in 0.1 s
   *  and stays out until the button chord lands on the last word (Video 04). Default: no drop-out */
  musicDrop?: WordRef;
  /** Engine 4.5 (opt-in, needs `music: { file }`): a 2-track music switch. The score plays until `at` (a spoken word or seconds), then
   *  `track` (assets/music/<track>.mp3, e.g. "cry-instrumental") takes over from its start to the end of the film.
   *  transition "crossfade": the score fades out as the track fades in over `fadeDuration` s (default 1.5);
   *  "silenceDrop": the score hard-cuts to silence at `at`, the track fades in after `silence` s of dead air (0.5-1.0, default 0.8).
   *  `gain` trims the new track in dB. Ducking under VO/SFX, the -14 LUFS master and the dual export (scored + no-music) are unchanged. */
  musicSwitch?: { at: WordRef | number; /** seconds added to `at` (negative: the cut falls before the word, e.g. -0.7 puts a 0.7 s dead beat before the line that starts the emotional act) */ offset?: number; track: string; transition: "crossfade" | "silenceDrop"; fadeDuration?: number; silence?: number; gain?: number };
  /** automatic sound effects for effects marks, transitions, kicks, jumps, falls and footsteps (default true) */
  autoSfx?: boolean;
  /** camera motion blur on fast moves (flights, whips, zoom-throughs): true = a 180-degree shutter, or the exposure in
   *  frames. Slow creeps stay sharp. Default off */
  motionBlur?: boolean | number;
  /** controlled motion blur (2.0 blur correction, needs motionBlur): heavy smear only on the frames a whip or
   *  zoom-through actually rushes (5 out, 4 in) and then a ramp down, so a move lands sharp; lighter blur on framed
   *  glides, inserts and faces; whatever sits at the focus distance (the subject) smears far less than the background;
   *  a centre-weighted, shorter smear. Default off: films approved before it render exactly as they were */
  controlledBlur?: boolean;
  /** render engine generation. 2 = Visual Storytelling 2.0 render behaviours: card canvases that draw identically
   *  whatever the render worker drew before (exact chunk seams on fast camera flights). Default 1: storyboards made
   *  before 2.0 render exactly as they were approved. 3 = engine 2 plus the Video 03 render corrections: the outline
   *  buffer draws only the faces the picture draws (no phantom lines when a camera grazes or enters geometry) */
  engine?: 1 | 2 | 3 | 4;
  /** Engine 4.5 defaults (opt-in, with `engine: 4`): strict Z-depth lanes (set / contact shadow / card / front VFX and UI), a 4-frame springPop on beat entry, pose changes
   *  and the `springWords`, a 2 % dialogue bob, word-anchored face `snaps`, and the surface-contact preflight (engine4/e45.ts). Default false: nothing earlier changes */
  engine45?: boolean;
  /** Engine 4.5 "clean look" (opt-in, needs engine: 4; every new episode from Episode 6 sets it; code: engine4/clean.ts): AgX tone mapping with soft bloom (no blown whites), a toned-down ceiling, one warm
   *  practical plus a directional window key light with long grounded shadows, stronger ambient occlusion, textured PBR walls/floors/doors/lockers, a cohesive colour palette per room, 4-6 grounded background
   *  props per room, and matte character cards (no lit-side lift, no rim, no specular). Without it every film renders exactly as before. */
  cleanLook?: boolean;
  /** Engine 4.5: punchline words that fire a springPop on whoever says them */
  springWords?: string[];
};

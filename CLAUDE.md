# Thinkora production rules (all videos)

The goal is to publish very good videos consistently, not to keep improving the system. Use the existing pipeline
(`animation-studio/`, `npm run short -- <id>`); don't rebuild or refactor working systems. Keep changes narrow and
specific to the production. Additions only to protected assets (`npm run test:library`). The one approved exception is
Engine 4 (below): an opt-in pipeline for new videos that sits beside the existing one.

## THE PENGURUCKUS STANDARD (non-negotiable for every new episode, owner, 30 Nov 2026; hard-coded in Engine 4.5 so it does not depend on storyboard memory)
1. **1 sentence = 1 literal visual.** Every narrated line is physically demonstrated on screen the moment it is said: if the narrator says "every mean word adds 10 lbs", someone yells and the other person visibly slumps +10 lbs. Never sit on a random wall, a pole or a standing cutout while a rule is explained. (`shot-list.md` pairs every line with its `[PROP]` and `[POSE/ACTION]`; see the 1-to-1 rule below.)
2. **Blender-baked PBR vignettes only.** No live three.js procedural boxes and no recycled school sets or Episode 1 kitchen (see "NO RECYCLED DEFAULT SETTINGS" below).
3. **A consistent 0:00 opening signature on every episode:** a 0.45 s un-blur (`blur(12px) -> 0`) with a sharp low thud, applied automatically to every `cleanLook: true` episode (`Short.tsx` and `sound/cues.ts`; switch off only with `blurIn: false`).
4. **Always-on character life** (clean look): breathing, blinks, glances, a syllable-rhythm talking bounce, `impactPop`, `weightSlump` (details in the clean-look section). No character is ever a frozen cutout.
5. **Clean faces:** `shockLines` is deleted from clean-look episodes and no comic overlay may sit over a face.
6. **Framing guardrails are preflight FAILURES** (badge safe zone, camera clearance and blind zooms, foreground obstruction; details below). A clean-look episode cannot render until it passes `npm run preflight` and `npm run e4-pace`.
7. **Act 1 meme SFX (the MyInstants pack) then a dead-silent emotional drop** (0.7 s silence into `cry-instrumental`) with every goofy SFX muted after it.

## Before production: estimate the cost
These rates were measured on this container (CPU WebGL):
- **Full-resolution local render:** about 4.4 s per frame. A 50 s film is 1500 frames, about 1 h 50 min.
- **540p preview** (`--preview`): about 1.5 s per frame, plus about 40 s to bundle. A 50 s film takes about 40 min;
  a 3 s section about 2 min.
- **Engine still** (`scripts/stills.mjs`): about 4 s at half scale, 12 s at full scale, plus the bundle.
- **Cloud 540p preview** (20 chunks, `render-request.json` with `"preview": true`, `publish: false`): about 15 min wall
  time for a 3-minute film (verified 19 Nov 2026, run 34). This is how previews are made.
- **Cloud final render** (20 chunks, `render-request.json`, `publish: false`): about 16 min wall time, then the QA
  workflow (`qa-request.json`, with seams and keep) about 3 min.

## Storytelling gate (mandatory, every new production)
Follow `productions/research/storytelling-system.md`.
- **A narrator carries the story;** characters speak only after the narrator has set up who they are and what's
  happening.
- **Explain every strange thing in words** the moment it appears.
- **No line may rely on knowledge the viewer wasn't given.**

Every new storyboard needs a `clarity` block: the premise, plus each fact the viewer must be told, with the words that
tell it. `npm run short` fails without it. The owner approves `productions/<id>/viewer-script.md`, not a screenplay.

### Hook & Retention Gate (0-3 s question-payoff rule; owner, 28 Nov 2026, permanent, every new episode)
- **Pattern interrupt (0:00 to 0:00.5):** every Short opens with a 0.4-0.5 s camera blur-in (`Storyboard.blurIn`, Engine 4) paired
  with a sharp, relevant SFX.
- **Force an immediate question.** Never open on a flat world premise alone ("In my world, everyone has X"). The first 2 s must
  put an urgent question or an impossible contradiction in the viewer's head, using one of four hook types:
  1. *Visual action / mid-climax:* drop straight into danger or a climax freeze-frame, then rewind.
  2. *Visual mystery / weird detail:* show an impossible visual anomaly at once.
  3. *Impossible stakes / hard constraint:* pair the world rule with a strict countdown or an expulsion / survival threat.
  4. *Contradiction / literal question:* state a direct paradox that demands an explanation ("Every lie shrinks you, so how is
     the biggest liar 7 feet tall?").
- **Step 1 check:** the top of `script.md` states `OPENING QUESTION:` and `PAYOFF:` in words, and every beat is checked to build
  toward answering that exact question, before any audio is locked.

### High-density SFX architecture (owner, 30 Nov 2026, permanent, every new episode from Episode 7; reference: PenguRuckus's "Candy Line" and our own Episode 1, which were far louder than Episodes 4-6)
- **Target density: one SFX every 2-3 seconds** (about 45-60+ across a 2-minute Short). `npm run preflight` and `npm run e4-pace` print `sfx:` / `sfx density:` for every clean-look episode and **warn** below 35 cues (scaled down for shorter films) or when any gap between cues is longer than 4 s. The only exempt gap is the intentional dead-silence window of a `silenceDrop` music switch. (`engine4/density.ts`; the cue sheet `audio/Short-<id>.cues.md` is the proof.)
- **Layer a micro-SFX on every visual beat:**
  - `0:00`: the blur-in whoosh-thud (automatic, `el_hit_sub`).
  - A crisp **`pop`** whenever a prop, badge, text note or character enters the frame (for example a `pop` at 0:03).
  - A **`whoosh`** on every fast camera cut, transition and moving object (for example a `whoosh` at 0:12).
  - A **magic / rule-trigger SFX** every time the world rule activates (a statue forms, time freezes, the weight ticks up).
  - **Literal prop foley** on every physical action: crunch, footsteps, paper rustle, door click, thud, splash, coin jingle, sniff.
- **Clue callback SFX.** Give each key mystery clue ONE signature sound (a cash-register *ka-ching*, a glint *sparkle ding*, a metal *stamp*, a *splash*) and use the **exact same cue name** when the clue is planted in Act 1 and when it pays off in Act 3, so the ear connects the dots before the eye does. List each clue's sound in `script.md` next to its plant and payoff beats.
- **MyInstants policy.** Pull freely from `myinstants.com` (vine boom, goofy cartoon running, cartoon slip, record scratch and so on, via `npm run myinstants -- add`) to pack comedic energy into **Act 1 (`0:00-0:35`)** and any funny beat. In serious or eerie Act 2/3 moments switch to 100 % literal foley, dramatic stings and the clue callbacks, so the tension never breaks (the sound planner already refuses any `mi:` cue after a `silenceDrop`).

### How we explain things on screen (owner, 30 Nov 2026, permanent, every new episode from Episode 7)
Never pause to lecture the viewer. Every rule and every clue follows **Cause -> Concrete Prop -> Payoff**.
- **1:1 literal visual sync on every beat.** Never park the camera on a standing character while the VO explains something; cut straight to the literal subject. "Trees are lollipops" = a low-angle shot of a giant lollipop. "Thin orange slices" = an extreme close-up of sliced carrots on a plate. "The king hadn't come yet" = a shot of the empty throne (it sets up the twist visually). "All the same height" = a low-angle shot straight down a row of identical statues.
- **Background framing tells the story.** Keep the world's threat, rule or key landmark visible **in the background** (gingerbread statues framed right outside the window during a quiet indoor scene), so the stakes are always on screen.
- **Hard colour coding.** Give every location, or each side of a conflict, an unmistakable palette (pink and pastel against green and wood) so the viewer knows where they are in a 0.5 s cut without a title card. `CLEAN_KITS` carries one palette per set.
- **Hide Chekhov's guns as normal chores.** Plant 2-3 mystery clues casually inside the Act 1 daily routine and cut to a **readable flat-lay of the proof** (a hand-drawn note, a dated notebook page, a sign) instead of narrating the information.
- **2-second callback flashback at the climax.** The instant the protagonist solves the mystery, flash back for 1.5-2 s to the exact Act 1 clue shot (the same framing, with the clue's signature SFX), so the viewer's brain connects the dots immediately. This is the Flashback rule below applied to the solve.

### Arm and hand poses (owner, 30 Nov 2026, permanent; character rig `characters/figure.ts`, `Gesture`)
Characters rarely stand empty-handed with the arms glued to their sides. Use these six reusable poses on the key beats (`preflight` and `e4-pace` warn when more than half of the actor-shots are empty-handed; test clip `poses-test`):
1. **`point` / `present`:** one arm extended straight toward a prop, clue or threat, OR (`raiseHand`, `pointUp`) one arm raised high holding a key object (the king pointing at the statue while he lies; Olive raising the red gumdrop and shouting "Stop, it's just food!"). One raised or extended arm directs the viewer's eye.
2. **`holdProp`:** both hands grip the prop in front of the chest (a mug, a tool, a note, a cart handle), so props never float near a character. Set `hold: "<item>"` too.
3. **`warn`:** one arm straight up during a warning or plea (sick Dad raising one arm from the bed: "Never get it wet").
4. **`greet`** (or `wave`): one arm in a high slow wave, for example through a window: friendliness with no dialogue.
5. **`shockArmsOut`:** both arms thrown wide and up in a fall, a jump-scare or a sudden shock.
6. **`handoff`:** one arm stretched across the counter, palm up (with `hold: "<item>"` the item travels with the hand), for a trade, a payment or a give-and-take; give the other character the same pose to meet it.
A seated actor keeps the seated arms: stand the character up for a gesture (Episode 6: Mom stands to raise the mug).

### Show the ACTION, not just the object (owner, 1 Dec 2026, permanent, every new episode)
Never illustrate a verb with a static picture of an object. If the narration says a character climbs, scrapes, peeks, marches or smashes, the frame MUST visibly animate that physical action: the character moving up the ladder, the hand and scraper moving across the glass with the paint flaking off, the character walking up to the window and leaning in with a shocked face, the crowd advancing up the steps with a walking bounce, a real impact with sparks, a camera shake and broken pieces. Plan every verb in `shot-list.md` as `[ACTION]` (what moves, from where to where, over how many seconds), build the missing motion (a `walk` with `airborne` for a climb, alternating gesture `keys` for a scrape, a prop state with a short glide for flakes and sparks) in Step 1, and check it on a still sequence. A shot of the finished state (a ladder, a bare lantern, a standing crowd, an intact panel) never counts.

### First-Watch Clarity check (owner, 1 Dec 2026, permanent, before ANY VO or storyboard)
Read every line and ask: **"Would a 10-year-old scrolling at full speed understand this instantly on the first watch?"**
- **Zero idioms or metaphors:** never "walks on eggshells", "bite the bullet", "under the table", "penny by penny", "strutted". State the literal cause and effect in plain English ("Nobody is allowed to get mad").
- **Zero logic gaps:** never assume the viewer connects two dots alone. Use a short rhetorical question to lead them through the mystery step by step ("How is it still blue while he's screaming? That's not normal.").
- Put the result of this check at the top of `script.md` (one line per line of narration that was rewritten, and why).

### Flashback rule (owner, 30 Nov 2026, permanent, every new episode)
- Whenever a character recalls a specific past memory (a dated diary entry, "remember when..."), **cut to a brief visual flashback** of that memory (1.5-3 s, a soft sepia wash with a vignette: `freezeTint` variant `memory`) instead of holding on a close-up of the speaker's mouth. The narration keeps playing over it; a readable `flatLay` of the written source may lead into the flashback. Never park the camera on a talking mouth while the words describe something that can be shown.
- Reuse a baked vignette for the flashback when the memory belongs there (a rainy bus stop for a night in the rain); no new set is needed for a 2 s memory.

### Strict 1-to-1 literal action rule (owner, 28 Nov 2026, permanent, every new episode)
- **No generic placeholders.** Every VO line that mentions a physical action, prop or posture must show that exact action and
  prop on screen. Never substitute a generic hallway-standing or walking shot.
- **Examples:** "carried his books" = the character physically holds a heavy stack of books; "did his homework until midnight"
  = seated at a desk writing on paper with a glowing `12:00 AM` clock; "shrank into the walls" = pressed flat against the
  lockers with hunched shoulders.
- **Step 1 check:** `shot-list.md` lists the exact `[PROP]` and `[POSE/ACTION]` for every beat. A prop or pose that does not
  exist yet is flagged in Step 1 and built in Step 2; never fall back to a generic walk cycle.
- **Transitions and camera variety:** rotate the camera (high-angle / bird's-eye, tight prop and action inserts, reaction
  punch-ins; no static medium-shot streaks) and put a 2-3 frame flash / RGB-glitch transition plus an SFX at each major act
  pivot (`Storyboard.glitch`, Engine 4).

## Format system (the owner's standing rule; revised 26 Nov 2026: every new video)
- **No frame-0 banner, no intro title card, no end-screen CTA.** The 21 Nov frame-0 banner rule is withdrawn. Open
  *in medias res*, with physical visual action in the first 0-2 s. The only call to action allowed is one 1-second line
  built into the story, and only when it naturally strengthens the ending; otherwise cut cleanly. The comment question
  goes in the pinned comment. Published productions keep what they have: never edit an old storyboard to remove its
  banner or cards.
- **The hook:** one concrete sentence, readable at a glance. Either an everyday situation then the twist ("Imagine
  your mum is making you breakfast. Then she texts you."), or the One-Rule + Irony hook (winning-patterns.md). No
  vague teasers.
- **Story shape:** a 3-act arc with active tension, not a list: a 0-2 s physical hook, then an escalating complication
  and rising stakes, then a twist payoff. No listicles. The default framework is the 7-Beat "One-Rule World" in
  `productions/research/winning-patterns.md` (a default to adapt, not a template to force).
- **Narration:** short, punchy, conversational sentences; no uniform explainer tone. Put a deliberate 0.2-0.3 s beat
  pause right before each punchline and reveal, and use dynamic vocal delivery (ElevenLabs v3 audio tags, a changing
  pace and weight).
- **Pace:** a visual change (a cut, an insert, a new angle or a big camera move) every 1.7-2.1 s on average on engines
  1-3; every 1.5-2.0 s on Engine 4.
- **Variety:** 5-6 distinct rooms or lighting setups per video.
- **Length:** 40-70 s by default (44 of the 50 top videos studied fall in that range); a story built on the 7-beat
  framework may run 60-120 s.
- Check these numbers on the timeline before rendering, and report them with each preview.

## GitHub Actions: never poll (the owner, 26 Nov 2026)
- After committing a `render-request.json` or `qa-request.json`, **give the owner the run URL and stop immediately.**
  One lookup right after the push to get the URL is fine; if the run isn't listed yet, give the Actions page
  (`https://github.com/deslmao/claude-animated-shorts/actions`).
- **Never poll or wait for a render or QA run:** no repeated `actions_list` / `actions_get` calls, no `sleep` or
  `until` loops, no `send_later`, no `ScheduleWakeup`, no scheduled check-in, no Monitor on a run.
- The owner says when the run has finished (and uploads the preview). Only then read the run result, the logs and the
  artifacts.

## Engine 4 pipeline rules (owner-approved 24-26 Nov 2026; plan: `docs/architecture/engine4-proposal.md`)
**Opt-in only. Never migrate silently.**
- Preserve the existing pipeline (engines 1-3). Engine 4 is selected explicitly in a new storyboard (`engine: 4`), for
  new videos only.
- Keep every existing production and its configuration unchanged. Never silently migrate an older video. Any Engine 4
  code path must leave `engine <= 3` output identical (check with `npm run test:library` and preflight).
- Build it in phases. Each phase ends with the test stills or clip agreed in the plan, shown to the owner for review
  before the next phase starts. No renders beyond those agreed test frames until the owner approves.

**The five standards (non-negotiable for Engine 4 videos):**
1. **Unified 3D PBR environments.** One cohesive lighting engine for every environment (no mixing flat toon rooms with
   Blender scenes). No outlines on backgrounds or furniture: outlines stay on the 2D characters only. Real lights
   (warm practical lamps plus a cool rim or window light), real cast shadows from the characters onto floors and walls,
   ambient occlusion, and light atmosphere (fog, dust motes, bloom).
2. **Dynamic 3D camera.** Never hold on a flat poster, wall frame or infographic for more than 2-3 s. Use physical
   moves (dolly, truck, orbit, over-the-shoulder) with a subtle handheld drift on every shot, so no frame is ever
   frozen. Vary the focal length (24-35 mm establishing, 85 mm close-ups with depth of field) and add a 5-10 frame
   impact shake on hits, reveals and punchlines. A visual beat or angle change every 1.5-2.0 s.
3. **Expressive character animation.** 2-3 distinct key poses per shot (leaning in, slumping, gesturing, prop
   interaction), with snappy fast-out slow-in easing and slight squash and stretch or overshoot. Ambient secondary
   motion in every scene (flickering lights, dust, swaying objects, background movement).
4. **Viral pacing and mobile composition.** In medias res, no title cards or banners. Captions of 1-2 words, centred in
   the mobile safe zone, at **5-6 % of the screen height (about 100-115 px at 1080x1920)** with a heavy stroke or drop
   shadow. Any number or stat is a bold, oversized 3D or full-screen element, never tiny text inside a wall frame.
5. **Audio-visual punch.** Every physical action, camera whip and reveal has a layered SFX cue, and the music ducks
   6-10 dB (8 dB by default) under dialogue punchlines.

**Phase 1 technical guardrails (lighting and sets):**
- **Character outlines:** when the screen-wide outline pass (`look/ink.ts`) is off for Engine 4 worlds, Gordon, Lucy and
  every other 2D character keep clean outlines from their own shaders or textures, so they pop against the realistic set.
- **Colour management:** match Blender to three.js: ACESFilmic tone mapping and correct sRGB / linear colour spaces, so
  baked lightmaps aren't washed out or crushed. Bake the indirect bounce light into lightmaps; use live three.js lights
  for the dynamic character shadows and rim lighting.

**Engine 4.5 defaults (owner-approved 29 Nov 2026; every new Engine 4 episode sets `engine45: true`; code: `engine4/e45.ts`; test clip: `e45-test`):**
Opt-in and fully backwards-compatible: a storyboard without `engine45` renders pixel-identically (checked on Episodes 1-4 stills and preflight). The five standards above still apply; 4.5 makes three of them automatic.
1. **Four strict Z-depth lanes.** Lane 1 Back: the set and its 3D surfaces. Lane 2: the auto contact shadow, a soft dark oval pinned to the surface top directly under every character's feet (it follows jumps and `size` scaling). Lane 3: the character card. Lane 4 Front: foreground VFX and UI (`popPuff`, `shockRing`, `heightBadge`, `lvlBadge`, `systemWindow`, `arrowGlyph` and the four comic overlays); they are pulled 0.35 m toward the camera and drawn over everything, so they never slice through a card or the set. Nothing else goes in Lane 4; never put a prop in front of a card any other way.
2. **Contact preflight.** With `engine45`, validation fails if an actor's feet are not ON the surface under them (y 0, or a top declared in the set layout's `surfaces`: a bench, a desk, a chair). Sets without `surfaces` are exempt: add `surfaces` to a set before using it in an Engine 4.5 episode (cafeteria and principal's office have them).
3. **Automatic springPop and dialogue bob.** On every shot entry, every pose change (`keys`, `beats`, `snaps`) and every word in the story's `springWords`, the card runs a 4-frame inverse squash and stretch: scaleX 1.08 / scaleY 0.92 -> overshoot 0.97 / 1.04 -> settle 1 / 1 (eased, never linear). While an actor is speaking (or inside its `talk` spans) the body bobs 2 % in height about 2.6 times a second. List the punchline words in `springWords`; don't add hand-made squash for the same beat.
4. **Mid-line micro-expressions.** `ActorSpec.snaps: [{ word, expr, brow, look, hold }]` snaps the face (expression, brows, gaze) on an emphasis word for `hold` seconds (default 0.5), then the authored face returns; the snapped face stays while the mouth talks. Use at least one snap per long line; no character holds one static face for a whole beat.
5. **Four comic overlays (Lane 4), hovered on an actor** (`hover: { who, side, lift }`, step 1 pops it in with an overshoot): `angerVein` (anger), `sweatDrop` (nerves), `shockLines` (shock), `smugSparkle` (smug). Pair each with the matching snap.

**Engine 4.5 two-track music switching (owner-approved 29 Nov 2026; opt-in, Episodes 1-5 audio unchanged):**
- **Asset:** `animation-studio/assets/music/cry-instrumental.mp3` ("Cry" instrumental, 4:17, level-matched to `morning-mood`; credits in `assets/music/README.md`). Use it for the emotional Act 2/3 pivot of future episodes; Act 1 stays on the upbeat baseline (`morning-mood`).
- **Config** (needs `engine45: true` and `music: { file: "morning-mood", ... }`): `musicSwitch: { at: {word, n?} | seconds, track: "cry-instrumental", transition: "crossfade" | "silenceDrop", fadeDuration?, silence?, gain? }`.
  - `crossfade`: the baseline fades out while the new track fades in over `fadeDuration` s (default 1.5), starting at `at`.
  - `silenceDrop`: the baseline hard-cuts to dead silence at `at`, stays silent for `silence` s (0.5-1.0, default 0.8), then the new track fades in over `fadeDuration` (default 0.4).
  - The new track plays from its start to the end of the film; `gain` trims it in dB. Ducking under VO/SFX (8 dB on punchlines), the -14 LUFS master and the dual export (scored + `.nomusic.mp3`) work as before. Code: `story/types.ts` (`musicSwitch`), `sound/cues.ts` (compiles it to a layer), `sound/build.py` (layer `xfade` / `mute`). Without `musicSwitch` nothing changes.

**Recurring `(animated)` cast voices (owner-created in ElevenLabs, registered 29 Nov 2026; presets in `src/studio/voice/voices.ts`; use these for every new episode):**

| Character | Preset | ElevenLabs name | Voice ID |
|---|---|---|---|
| Principal Hale | `animPrincipal` | Principal (Animated) | `0h2lIAQiO5iLRy1telB4` |
| Coach / Mr. Park | `animCoach` | Coach (animated) | `Co5cmg6klkMAYsZtvK0M` |
| Mrs. Lee | `animMrsLee` | Mrs. Lee (animated) | `xtJI4bhKxO6o9o1ubTFH` |
| Mia / Tia | `animMia` | Mia (animated) | `tCwQvFUpKWESBPZXlAGq` |
| Tom | `animTom` | Tom (animated) | `KoCUBXWzwkTrP38EnX3a` |
| Mom / parent | `animMom` | Emotional Mom / Parent (Animated) | `JN1VOrw9yY01dj0v8rhU` |

Episode 5 (`time-freeze-1`) uses `animPrincipal` for Principal Hale. Episodes 1-4 keep their existing voices. No separate Tia voice was found: Mia's voice covers Mia and Tia.

**Engine 4.5 CLEAN LOOK + cinematic camera and storytelling (owner-approved 29 Nov 2026; every new episode from Episode 6 sets `cleanLook: true` next to `engine45: true`; opt-in: Episodes 1-5 render pixel-identically, checked on stills and preflight):**
*Part 1: Episode 1's clean visual quality* (code: `engine4/clean.ts`, `look/StudioFilm.tsx`; test clip `clean-test` vs `clean-test-off`, same cameras):
1. **No blown whites.** AgX tone mapping (instead of ACES) and a soft bloom (intensity 0.14, threshold 1.6: only real emissives glow). Ceiling-panel emissives are cut to about a third and the hemisphere fill to 0.4x, so ceilings, walls and hair never clip to #FFFFFF and no glare bleeds over characters or UI badges.
2. **Episode 1's lighting formula.** One warm practical (a pendant bulb with a warm point light) + one directional window key (warm, ~42 degrees, long readable cast shadows across the floor) + stronger N8AO ambient occlusion (intensity 3.6, radius 0.7: wall corners, under furniture and props). The ceiling point lights are scaled to 0.45x; no flat overhead flood.
3. **No flat untextured surfaces.** Flat-colour floors get plank/tile grain with a glossier grounded specular, walls get plaster bump + roughness, ceilings a warm soft plaster, doors and lockers scuffed roughness with a little metal. Textures are procedural canvas maps (`clean.ts`: plaster, grain, scuff).
4. **Lived-in, cohesive sets.** Each room has its own palette in `CLEAN_KITS` (sage hall, cream classroom, peach cafeteria, parchment library, tan and burgundy principal's office; no white-on-white) and 4-6 grounded props: two posters, a wall clock, a corkboard, a plant, a bin and a rug (rooms that suit one), plus the pendant lamp. Dressing sits on the SIDE walls and in corners only (each set's back wall already carries its own board, shelves and windows). Add a new set to `CLEAN_KITS` (room bounds + palette) before using it in a clean-look episode; a set without a kit still gets the lighting and the post chain, but no dressing.
5. **Blender note.** Our live renderer is three.js in Remotion; Blender only bakes a set's GLB and lightmap offline (Episode 1's kitchen). The clean look is therefore applied at render time to the three.js sets and the post chain, and a Blender-baked set keeps its own lightmap and takes the same AgX, bloom and AO settings.
*Part 2: matte faces.* With `cleanLook` the character cards are matte (`uMatte` in `look/cardshade.ts`): no lit-side lift or top-light boost, no warm rim line, skin capped below white. Character cards use an unlit-diffuse (Lambert) shader with no specular term, so no light can streak a glare line across a face; the painted shading is only a darker crescent on the far side. No white crescent or cheek highlight is painted into the face drawings, so there was nothing to strip from the textures; the white arcs seen on faces came from overexposed lights and the lift/rim, which matte mode removes.
*Part 3: PenguRuckus-level camera and storytelling.* Stop defaulting to flat eye-level mediums. Shot library (`engine4/shots.ts`, `SHOTS.*`, each returns an `{ move: "at", ... }` camera; the older `move` kinds `highAngle`, `lowHero`, `overShoulder`, `dutch`, `follow`, `orbit`, `crane` also exist):
- **World-establishing / bird's-eye (`SHOTS.aerial`, 45 degrees):** show the geography and the world rule clearly in the first 10 s.
- **Power angles (`lowAngle` up at intimidating, wealthy or dominant characters and monuments; `highAngle` down at defeated or vulnerable ones).** Keep high angles at 40-50 degrees: steeper flattens a figure.
- **Foreground-framed (`ots`, `peekThrough`):** frame over a shoulder (watching someone draw or write) or past bars, doorways and props on purpose, for depth. Never accidental head-blocking.
- **Clean top-down inserts (`flatLay`):** whenever the story relies on written text (a note, letter, maths, cheat sheet) cut to a centred, 100 % readable top-down insert with zero UI overlap (keep timers and badges off the paper).
- **Three more named patterns (owner, 29 Nov 2026):** (1) **`window_frame`:** shoot through a window, a glass partition, a doorway or bars so the glass frame, its reflections and a soft foreground edge sit in the shot for depth (`SHOTS.peekThrough` with the camera right behind the frame; the foreground blur comes from a shallow lens, `cInf`); use it for watching someone who does not know they are watched. (2) **`prop_extreme_cu`:** a Chekhov's-gun prop fills 60-70 % of the frame (an extreme close-up, 50-85 mm lens, a tight `SHOTS.flatLay` or `lowTrack` framing) every time the prop is planted and every time it pays off, so the viewer registers it before they know why. (3) **`clue_reveal_cut`:** a sharp hard cut (no glide, a 5-10 frame shake and an SFX hit) to the visual clue or to a reaction face in the beat right before a twist, so the viewer sees the answer a heartbeat before the narration says it.
- **Motivated movement:** `track` (smooth follow along walking/running beats), `lowTrack` (low to the ground on a key prop), and subtle Dutch tilts (`dutch`, 2-6 degrees) on chaotic or tense moments only.
- **Storytelling rules:** (a) *Chekhov's gun:* plant 2-3 physical props or motifs in Act 1 that pay off logically or emotionally in Act 2/3 (list them in `script.md` with the beat of each plant and payoff; the Step 1 check verifies them). (b) *Lighting as emotion:* use lighting contrast or a colour-temperature shift (dark and warm vs bright and harsh) on the Act 2/3 emotional pivot, so the light tells the story with the narration (pair it with the music switch). (c) *Active physical staging:* characters interact with props and the set (leaning over desks, carrying things, looking up, holding on to things) instead of standing stiffly facing the camera; `shot-list.md` lists the `[POSE/ACTION]` for every beat (see the 1-to-1 rule).

**Engine 4.5 PENGURUCKUS DEFAULTS (owner, 30 Nov 2026; automatic for every `cleanLook: true` episode, no storyboard setup needed):**
- **0:00 opening signature:** `Short.tsx` defaults `blurIn` to `{ dur: 0.45, px: 12 }` and `sound/cues.ts` adds `el_hit_sub` (a low thud, major hit) at `t = 0` unless the storyboard already has a hit in the first 0.35 s. `blurIn: false` disables both.
- **Always-on life (`compile.ts`, helpers in `engine4/e45.ts`):** breathing (the body height rises and falls about 1.2 % at 0.3 Hz), blinks and glances (the existing idle), a **syllable-rhythm talking bounce** (`syllableBob`: one soft pulse per syllable inside each spoken word's own timing, about 3.5 % of the body height, plus 1 % while speaking; the word timings come from the voice audio, the waveform itself is not available at render time), mouths on the word timings (already in). Frozen actors (`frozen`) stay still.
- **`impactPop`** (a 0.18 s squash and stretch: 1.14 / 0.86, overshoot, settle) and **`weightSlump`** (the body sinks gradually, shoulders and head drop; no tremble: the owner found the characters were constantly shaking in Episode 6, so nothing in the rig shakes any more): `ActorSpec.impactPop: [{ word | t, dt? }]` and `ActorSpec.weightSlump: [{ word | t, to: 0..1.2, dur? }]`. A weight badge (`freezeTimer` variant `W<n>`, hovering on the actor) drives both AUTOMATICALLY: the actor slumps in proportion to `n` (340 lbs = the full slump) and pops at every change of the number.
- **`shockLines` is banned** in clean-look episodes (validation error), and every comic overlay (`angerVein`, `sweatDrop`, `smugSparkle`, `dripping`) must hover with `part: "head"` so it sits beside the head, never over the eyes.
- **Framing guardrails (`engine4/guards.ts`, run by `npm run preflight`; `npm run e4-pace` prints them as `clean-look guards:`)**, sampled every 5 frames, each a hard FAIL: (1) **badge safe zone:** a badge must sit fully inside the safe frame (|x| 0.96, top 0.94, bottom -0.9) while it is on screen, never behind the camera; (2) **minimum camera clearance:** no camera within 0.9 m of a character's torso, within 0.3 m of a set wall, or staring into a blank wall (the view hits a wall within 1.2 m with no character in the middle and no badge); (3) **foreground obstruction:** a character who is not the shot's subject (the actor nearest the frame centre) may not cover more than 15 % of the frame in front of the subject.
- **MyInstants and the music switch:** unchanged (see the MyInstants section): the pack is auto-normalised, and after the `silenceDrop` into `cry-instrumental` no `mi:` cue may play.

**"Dice World" quality bar and PART 4: environment variety and vignette sets (owner, 29 Nov 2026; every new episode from Episode 6; reference: the owner's "Dice World" video, 2:29):**
*What makes the reference feel like a 2.5-minute Pixar short, and what we copy* (the reference is a simple blocky world: its quality is craft, not polygon count): (1) a 5-second high-concept + unfairness hook; (2) an innocent emotional anchor for the hero (a pure motive, not money or pride); (3) a twist built on real logic or physics the viewer can follow, so they feel smart when they connect the dots; (4) a triple Chekhov's gun, every prop of the first 40 s paying off later (one of them visually explains the mechanism, one flips meaning, one lands the last emotional line); (5) poetic justice, where the villain loses to his own greed, not to force; (6) a one-second false beat of dread before the climax; (7) bird's-eye establishing, power angles, shots through foreground objects, clean flat-lay inserts for anything the viewer must read, and motivated tracking; (8) lighting that IS the plot (cosy lit dark vs harsh bright daylight, and a final reversal of the light); (9) active blocking (pushing, drawing, leaning, carrying, running, clinging, looking up), never standing stiffly; (10) sharp readable face beats and a few highlighted caption words (white with a heavy outline, a colour only on the plot-critical word, never over a face); (11) zero-fluff rhythm: short punchy sentences, no filler. `script.md` carries a one-line check of each of these before audio is locked.
*Realism is what lifts the quality* (Episode 1's kitchen: clean, believable, lit like a real room): real material textures, real directional light with grounded cast and contact shadows, believable scale, lived-in props, and nothing flat or glowing; clean means no clutter, no blown whites, no overlay spam. Every set follows the clean-look rules above.
*PART 4, environments:*
1. **4-6 distinct environments per 2-minute episode:** distinct locations, or distinct lighting states of one location (warm sunset vs cold night), so the setting resets the viewer's attention every 15-25 s. No single location + lighting runs longer than 25 s in a row. `npm run e4-pace -- <id>` prints `variety:` (sets, set+light combinations, longest stay) and warns for clean-look episodes below the minimum (4 for films of 90 s or more, otherwise 3) or above 25 s in one place.
2. **A signature palette and light temperature per set,** never the same flat overhead light across two locations (for example: a cosy warm lamp-lit bedroom, a cool overcast street, a golden-hour rooftop, a dim moody hallway). Choose the temperature to match the emotion of the beat (see "lighting as emotion").
3. **Compact camera-facing vignettes, quality over size.** Do NOT build giant, empty 360-degree rooms. Build a tight, high-detail stage for the exact camera angles the beat needs: Episode 1's PBR textures, directional light, and 4-6 grounded hero props per vignette (story props in the foreground, set dressing behind). Size the set to what the cameras see: if no shot looks at a wall, that wall is not built. A new vignette goes through the same checks as any set: room bounds in `e4-pace` ROOMS, `surfaces` for contact, an entry in `CLEAN_KITS`, and a camera still from every planned angle before the story is written against it.

**Episode 6 lessons (30 Nov 2026; every one is now a guard or a rule, so it cannot repeat):**
1. **Real character heights.** The badge guard measures an adult at 1.8 m, a seated adult at 1.15 m and a child at 1.3 m, and adds Lane 4's 0.35 m pull toward the camera (a badge clipped the frame top at 1.65 m).
2. **No actor inside furniture** (a boy stood inside the bakery table): `engine4/guards.ts` `BLOCKERS` lists the footprint of every baked table, counter, wall, lamp post and prop an actor must not stand in; add the footprints of every new vignette (from its Blender script) before writing the story. It is a preflight FAIL.
3. **A gesture's hand stays in the 9:16 frame.** An arm reaches about 0.55 m to the side, so a camera on a gesturing actor must be at least `distance / 0.11` mm wide (2.8 m at 25 mm, 3.5 m at 32 mm). Validation fails a pointing, handing, warning or arms-out hand that is cut by the frame while the head is in shot. A close-up of a prop (hands only, no head) is fine.
4. **Seated actors keep the seated arms.** Stand the character up for any gesture (Mom stood to raise the mug).
5. **Never aim a camera into empty sky or a blank ceiling:** keep a landmark behind the subject (tilt the camera down, or raise it and look down 10-15 degrees).
6. **A flat-lay is checked on a still:** it must be upright, readable, and clear of cups and other baked props (move the prop in the Blender script and rebake if needed).
7. **Look at a half-scale still of every shot's first frame before any preview render** (a contact sheet), not only the key frames; fix every cut face, hidden prop and mis-posed hand first.
8. **Nothing shakes:** the strain tremble and the shaking of the new `warn` and `shockArmsOut` poses are removed.
9. **A line that must stand alone in the audio (a dead-silence drop, a different delivery) needs its own voice clip:** consecutive narrator lines merge into one clip and ignore `gap`; give the line a second key of the same voice (`leoAlt`) or another voice.

**Episode 7 additions (30 Nov 2026):** `Storyboard.memeSfxUntil` (the planner throws on any meme / cartoon MyInstants clip after that second; clips marked `goofy: false` in the pack registry are foley and allowed); the MyInstants starter pack is now 54 clips (`npm run myinstants -- list`); live roof lanterns (`roofLantern`, cyan / red / flash / paint states); props that are never in frame are dropped per shot in the Episode 7 storyboard builder. Action beats added 1 Dec 2026: `roofLantern` has a `scrape` state (the paint peels, cyan flakes fall, the flashlight shows; `"paint>scrape>flash"`), `sparkBurst` (an impact spark burst, one per step), items `bill50` and `hammer`, a footfalls `walk` with `airborne` for a ladder climb, a footfalls walk up the plaza steps (`march()` in the Ep7 storyboard) for a crowd march, and `leoSarc` (stability 0.32, style 0.40) as the Ep7 narrator voice (`leo` is unchanged).

**ENGINE 5.0 (owner, 1 Dec 2026; IN LOOK-DEV: do not use for an episode until the owner approves `tests/engine5-lookdev/`; Episode 8 is not started).** A Blender `bpy` pipeline that renders characters, props and sets LIVE TOGETHER in EEVEE (no flat characters over static baked backgrounds), so characters cast real shadows and show reflections. Code: `blender/engine5/e5.py` (core) and `e5_char.py` (test rig); the test: `tests/engine5-lookdev/` (`run.sh`, `lookdev.py`, `README.md`). Engine 4.5 and every earlier episode are untouched. The rules:
1. **EEVEE look.** AgX tone mapping; GTAO; soft shadows at 4096; Screen Space Reflections on glossy floors and shiny props (floor roughness about 0.1); **Bloom** on Blender < 4.2 (threshold 1.6, so only real emissives glow), or a compositor **Glare (Fog Glow)** node on >= 4.2 (`e5.add_glare`). 3-point light (`e5.three_point`): a crisp low sun as the key (hard shadows on wall and floor), a strong cool rim spot from behind, a soft fill. **Only the key casts shadows**: shadow-mapped point/spot/area lights give jagged terminators across faces, so rim, fill and prop lights have `use_shadow = False` (a prop light gets a `cutoff_distance` so it stays local).
2. **Black outlines.** `e5.add_outline(obj, thickness)`: inverted hull (Solidify, offset +1, flipped normals, a second shadeless-black material slot with backface culling). On every character part and hero prop; 0.05 m at 480p reads clean (0.02 vanished).
3. **Overshoot easing.** `e5.overshoot(owner, back)` sets every keyframe to `BACK` + `EASE_OUT`: poses, head turns and prop moves overshoot and settle. Blinks stay linear.
4. **Living faces.** `e5.auto_blink` (a blink every 2-4 s, seeded), `e5.idle_breathing` (drivers: body scale Z about 1.6 % at 0.3 Hz plus a bob; no keys, so it runs all film), `e5.mouth_from_wav` (mouth open from the VO's per-frame RMS). Rig order is root > squash (pose / impact pop) > breath (driver) > parts, so the three never fight.
5. **PURPOSEFUL STORYTELLING CAMERA (owner, 1 Dec 2026; replaces "zero dead shots" for Engine 5; reference: Rick's Clips, "Why Astronauts Can't Flush in Space").** The camera is a second narrator: every shot answers ONE question in the viewer's head ("How bad is this?", "Where does that go?", "What is he looking at?"), and when the joke is on a face or a background sign the camera STOPS so it can be read. Camera moving for its own sake (a random `slow_orbit`, an aimless pan) is banned. Every Engine 5 shot MUST be built with one of the five jobs in `blender/engine5/camera_system.py`, and each call must state its `question` (the helper refuses without it; `shot_report()` prints job + question per shot for `script.md`):
   - **`cam_locked()` LOCKED / micro-drift:** facial comedy and background gags (Mission Control locked while the screen flips to NO GO behind the director; the lounge TV reads NO FLUSHING TONIGHT while the New Guy rolls his eyes).
   - **`cam_pullback()` PULL-BACK:** start tight on a face or object, pull back (often through a foreground frame, a slight Dutch tilt) to recontextualise and prove the stakes in one move (cockpit navigator -> through the windshield to the ship in fake stars; the porthole -> the ship microscopic next to Earth).
   - **`cam_relay()` RELAY-RACE:** cause-and-effect chain reaction as rapid 1-2 s cuts that chase an object, force or magic from A to B across spaces instead of a character explaining it (toilet -> waste-vent hose -> nozzle -> the ship kicks sideways -> macro droplet -> it shatters into ice).
   - **`cam_pov()` POV:** a hard cut to the character's exact eyesight so a clue or joke reads in under a second (the taped star map; the phone reading Searching...).
   - **`cam_punch_in()` PUNCH-IN:** a noticeable move closer to the face right before a mistake, realisation or payoff so the eyebrows and eyes carry the beat (the New Guy sweating as he flushes; the navigator squinting through the sextant).
   Handheld Noise drift stays on every camera (tiny on LOCKED), and `e5.impact_shake` still fires on hits. **Framing:** in action shots the hero fills 40-50 % of the frame height; a soft front fill keeps his face readable when he is backlit; floor roughness about 0.3 so there are no hard white specular blobs.
   **Workbench camera test first:** prove any new shot sequence as a Workbench playblast (`e5.workbench_look`, under a minute for 10 s) before any EEVEE render (`tests/engine5-10s-camera-test/`).
6. **OFFICIAL CHARACTER (owner, 1 Dec 2026, locked): 3D Leo** (`blender/engine5/e5_leo.py`): the kid proportions of the 2D rig, warm brown skin (#c99067 family), dark curly hair fully visible, a **matte yellow hoodie with the hood DOWN** (bunched hood behind the neck, collar only), jeans, white trainers, spherical shoulder joints in the hoodie material, inverted-hull outlines. **Never switch the hoodie to black or red**, never put the hood up, and never fall back to the sphere placeholder (`e5_char.py` is look-dev only).
7. **DYNAMIC BODY ACTING (owner, 1 Dec 2026, every Engine 5 episode): no toy-soldier posture.** Leo's rig has hip + knee joints and a torso pivot at the waist (`e5_leo.make_leo`), and every pose must key `e5_leo.body(c, frame, twist, tilt, lean, head_lean, stance, kL, kR)`: a relaxed stance (feet apart, knees angled, weight on one leg, never feet glued together), a torso twist, a shoulder tilt and a head lean, so his silhouette visibly changes between shots. A held prop is used with the arm: the wand points along the forearm when he points (`wand` rotation about its length axis), never hangs vertical at his side.
8. **PENGU RUKUS MOVEMENT RHYTHM (owner, 1 Dec 2026, every Engine 5 episode).** Plan every shot into one of three tiers: (a) **Walk-and-Talk (~20%):** the hero walks toward or around the camera (towards it while explaining, down a tunnel toward a goal, in a circle flicking the wand on each beat), with hands, torso and props busy the whole time. Roughly one walk beat per 25-30 s (5-6 per 2.5 min). (b) **Active Physical Business (~55%):** nobody ever has the arms hanging (tossing and catching a fireball, winding up, leaning over a candle, stumbling back, leaning on a railing and pointing, opening and snapping shut a pocket watch). (c) **Planted Beats (~25%):** a character holds still only on a high-contrast comedy beat (not flinching at a fireball, hands in pockets while the villain charges, the smug smirk, the arm-extended point). `shot-list.md` tags every shot WALK / BUSINESS / PLANTED.
9. **Practicalities (Blender 4.0, software GL via llvmpipe):** `blender -b` renders EEVEE headless (EGL warnings are harmless); about 7 s per 480x854 frame at 16 samples, so a 5 s clip is about 17 min. Iterate on single frames (`--still 60,95 samples=12`) and render the clip once the look is right.

**MyInstants SFX pack (owner, 30 Nov 2026; permanent, Engine 4.5):**
- **Where and how:** `animation-studio/assets/audio/sfx/myinstants/` holds the real MyInstants clips (`vine-boom`, `cartoon-slip`, `record-scratch`, `pop`, `gasp`) and `registry.json` (level, max length, `major` flag per clip). Drop any `.mp3`/`.wav` in it (or `npm run myinstants -- add <short-name> <file|url>`; `list` and `check` show the pack). A storyboard triggers a clip by name and timestamp with the cue name `mi:<short-name>` (for example a word-anchored segment cue `[word, n, "mi:vine-boom", dB, dt]`, or `Shot.sfx`). Never fall back silently to a generic library sample when the owner asked for a MyInstants sound: add the real clip first (this container can download from myinstants.com).
- **Everything on myinstants.com may be downloaded (owner, 30 Nov 2026).** Don't ask first and don't limit yourself to the starter pack: find what the beat needs with `npm run myinstants -- search <words>` (title and URL of the top hits) and add it with `npm run myinstants -- get <short-name> <words>` (adds the first hit) or `add <short-name> <url>`; then run `check` and trim the `max` length in `registry.json` if needed. Commit the clips you use (`cartoon-run` is already in the pack). The Act 2/3 mute rule below still applies.
- **Auto-normaliser (`sound/myinstants.py`, in the mixer):** ffmpeg trims leading and trailing silence, caps the clip at its `max` length, fades the edges, and `build.py` levels it to a momentary loudness relative to the VOICE (default -11 LU, so it sits under speech and never clips); the master keeps -14 LUFS and the true-peak ceiling. A `major` clip also ducks the music 8 dB like any major hit.
- **Act 1 comedic beats default to this pack** for punchy retention (a roast, a slip, a fail, a pop, a gasp).
- **Act 2/3 emotional pivots must cut every goofy MyInstants clip completely.** After a `silenceDrop` into `cry-instrumental`, no `mi:` cue may play: the sound planner throws an error naming the offending cues (`sound/cues.ts`). Emotional beats use only the quiet, diegetic library sounds.

**NO RECYCLED DEFAULT SETTINGS, and Blender-baked sets only (owner, 29 Nov 2026; every new episode from Episode 6):**
1. **Every new episode uses fresh, unique locations.** Never recycle the school sets (`e4Hallway`, `e4Classroom`, `e4Library`, `e4Gym`, `e4Cafe`, `e4Principal`) or Episode 1's kitchen (`e4Kitchen`), or any set an earlier episode already used. Pick the places that belong to the new story (a bakery counter, a lighthouse, a night bus...). A set already built for one episode is not a default for the next.
2. **Build each vignette in Blender with Episode 1's exact bake pipeline,** not as a live three.js procedural room: `blender/sets/<set>.py` (derived from `blender/sets/kitchen.py`: real Poly Haven CC0 PBR textures with per-material tints, bevelled 3D furniture and hero props, Cycles indirect-light lightmap baked at 2048 px / 96 samples, exported as `.glb` + `.exr`) -> `animation-studio/public/e4/<set>/` -> `src/studio/engine4/<set>.ts` (loads the GLB, lightmap on uv channel 1, live sun + pendant spot lights + dust, `root.userData.baked = true`) -> register the set in `themes/e4/index.ts` (SetDef, layout with `surfaces`, setMeta), add its room to `e4-pace` ROOMS. The clean-look layer treats a baked set as finished: it keeps the set's own lights, textures and dressing and only adds AgX, the soft bloom, the stronger ambient occlusion and the matte character cards.
3. **Test one vignette first:** bake it, render one still with the lead character standing inside it (a `<set>-test` story), and show the owner before building the rest. Rebuild command and status live in `productions/<id>/vignettes/README.md`.
4. **Bake checklist (lessons from the bakery):** a decal (menu, sign, calendar) must sit on a wall facing +z (the unit-UV mapping uses the x and y of the face); keep the live sun's elevation about 30 degrees so the window light reaches the customer-side floor past the counter; metals need roughness of about 0.3 or more because the live scene has no environment map (full metal renders black); glass is a transparent material excluded from shadows; use at least 2048 px for the lightmap (1024 shows stair-stepped light on curved props).

**Audit gates (inspect and cite before changing anything):**
- **Before Phase 2:** inspect and cite the exact camera controller files in the codebase before modifying the camera
  system.
- **Before Phase 4:** inspect and cite the exact audio and SFX pipeline files before building automatic SFX and 8 dB
  music ducking.

## Publishing description template
Every description (the YouTube description, and the caption on TikTok and Instagram) carries this advertiser-friendly
disclaimer before the hashtags, word for word: "This is an original, fictional animated story made for entertainment.
All the characters and events are made up, and nobody is actually hurt." Keep the existing rules: the AI disclosure
note and the hashtag limits in each video's `publish/PUBLISHING.md`.

## Preview workflow
1. **Validate and check first** (`--until checks`): it's free, and it catches framing, clearance and timing problems
   before any render.
2. **Look at half-scale stills** of the key frames (one batch, `stills.mjs ... 0.5`) to find composition problems.
3. **Render the 540p preview through GitHub Actions**, not in this container: commit `render-request.json` with
   `"preview": true`, `"chunks": 20`, `"publish": false` (the existing parallel renderer; nothing else changes). The
   preview is uploaded as the run's artifact `Short-<id>_preview-run<N>`.
   - This session can't download artifacts. The owner downloads the preview and uploads it here, and you inspect it
     for genuine visual and technical problems. Don't skip the inspection.
   - Render a preview in this container only if GitHub Actions genuinely can't (for example, the workflow itself is
     broken).
   - After pushing the request, give the owner the run URL and stop (see "GitHub Actions: never poll").
4. **For a problem, fix and re-render only that shot or a short section around it**, at 540p. A short section
   (about 3 s, about 2 min) can be rendered locally:
   `node scripts/render.mjs Short-<id> --preview --frames a-b --audio audio/Short-<id>.mp3 --out <file>`.
   Never re-render unaffected shots.
5. **Use full-resolution stills only for detail checks** (readable text, a crack, a thin line), and only for those
   frames.
6. **Make one focused correction pass,** unless a defect is serious.
7. **The final quality check is the cloud render plus its full QA.** Don't skip it, and don't duplicate it locally.

## Logs and handoff (the owner, 23 Nov 2026)
- Append every owner prompt, word for word, to `_log/PROMPTS.md`; every decision (with its date and reason) to
  `_log/DECISIONS.md`; and keep `HANDOFF.md` current, so anyone can take over at any moment.

## Claude usage
- **The engine has a knowledge graph** (`graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`: every function,
  theme, set, prop and story in `animation-studio/src`, and how they connect). To find where something lives or what
  uses it, query it first (`graphify query "<question>"`, `graphify explain "<name>"`) instead of reading files to
  search. Open only the file you then need to edit. After engine changes, refresh it with `graphify update` (code
  only, no model tokens).
- Keep reports concise: what changed, what was tested, what remains.
- **Every completed-video response includes the GitHub link to its titles and descriptions:**
  `https://github.com/deslmao/claude-animated-shorts/blob/claude/admiring-hopper-kbrb3d/productions/<id>/publish/PUBLISHING.md`
  (the owner's standing request).
- Read only the files the task needs. Reuse existing assets, rigs, camera moves and rendering.
- Run tests once after changes that affect them (an engine change means `npm test`; a storyboard-only change means
  `--until checks`). Don't re-inspect unchanged files or re-run unaffected tests.

## Known engine behaviour (avoid re-discovering it)
- **Walking and running actors are drawn side-on.** To show a run away from or toward the camera, use
  `walk.view: "back" | "front"`. For stairs, add `walk.footfalls`: the tread contacts, a foot landing on each.
- **A figure seen from steeply above flattens.** Keep cameras within about 50° of horizontal on actors.
- **The camera check counts any camera below floor level (y < 0.05) as inside scenery.**
- **A caption lingers about 0.25 s after its word,** so hold 0.3 s before cutting to a readable insert.
- **Any storyboard edit makes the soundtrack stale,** even a camera tweak. Run `--until checks` again right before
  committing a render request, or the workflow stops at preflight.

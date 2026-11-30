# Thinkora production rules (all videos)

The goal is to publish very good videos consistently, not to keep improving the system. Use the existing pipeline
(`animation-studio/`, `npm run short -- <id>`); don't rebuild or refactor working systems. Keep changes narrow and
specific to the production. Additions only to protected assets (`npm run test:library`). The one approved exception is
Engine 4 (below): an opt-in pipeline for new videos that sits beside the existing one.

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

**"Dice World" quality bar and PART 4: environment variety and vignette sets (owner, 29 Nov 2026; every new episode from Episode 6; reference: the owner's "Dice World" video, 2:29):**
*What makes the reference feel like a 2.5-minute Pixar short, and what we copy* (the reference is a simple blocky world: its quality is craft, not polygon count): (1) a 5-second high-concept + unfairness hook; (2) an innocent emotional anchor for the hero (a pure motive, not money or pride); (3) a twist built on real logic or physics the viewer can follow, so they feel smart when they connect the dots; (4) a triple Chekhov's gun, every prop of the first 40 s paying off later (one of them visually explains the mechanism, one flips meaning, one lands the last emotional line); (5) poetic justice, where the villain loses to his own greed, not to force; (6) a one-second false beat of dread before the climax; (7) bird's-eye establishing, power angles, shots through foreground objects, clean flat-lay inserts for anything the viewer must read, and motivated tracking; (8) lighting that IS the plot (cosy lit dark vs harsh bright daylight, and a final reversal of the light); (9) active blocking (pushing, drawing, leaning, carrying, running, clinging, looking up), never standing stiffly; (10) sharp readable face beats and a few highlighted caption words (white with a heavy outline, a colour only on the plot-critical word, never over a face); (11) zero-fluff rhythm: short punchy sentences, no filler. `script.md` carries a one-line check of each of these before audio is locked.
*Realism is what lifts the quality* (Episode 1's kitchen: clean, believable, lit like a real room): real material textures, real directional light with grounded cast and contact shadows, believable scale, lived-in props, and nothing flat or glowing; clean means no clutter, no blown whites, no overlay spam. Every set follows the clean-look rules above.
*PART 4, environments:*
1. **4-6 distinct environments per 2-minute episode:** distinct locations, or distinct lighting states of one location (warm sunset vs cold night), so the setting resets the viewer's attention every 15-25 s. No single location + lighting runs longer than 25 s in a row. `npm run e4-pace -- <id>` prints `variety:` (sets, set+light combinations, longest stay) and warns for clean-look episodes below the minimum (4 for films of 90 s or more, otherwise 3) or above 25 s in one place.
2. **A signature palette and light temperature per set,** never the same flat overhead light across two locations (for example: a cosy warm lamp-lit bedroom, a cool overcast street, a golden-hour rooftop, a dim moody hallway). Choose the temperature to match the emotion of the beat (see "lighting as emotion").
3. **Compact camera-facing vignettes, quality over size.** Do NOT build giant, empty 360-degree rooms. Build a tight, high-detail stage for the exact camera angles the beat needs: Episode 1's PBR textures, directional light, and 4-6 grounded hero props per vignette (story props in the foreground, set dressing behind). Size the set to what the cameras see: if no shot looks at a wall, that wall is not built. A new vignette goes through the same checks as any set: room bounds in `e4-pace` ROOMS, `surfaces` for contact, an entry in `CLEAN_KITS`, and a camera still from every planned angle before the story is written against it.

**MyInstants SFX pack (owner, 30 Nov 2026; permanent, Engine 4.5):**
- **Where and how:** `animation-studio/assets/audio/sfx/myinstants/` holds the real MyInstants clips (`vine-boom`, `cartoon-slip`, `record-scratch`, `pop`, `gasp`) and `registry.json` (level, max length, `major` flag per clip). Drop any `.mp3`/`.wav` in it (or `npm run myinstants -- add <short-name> <file|url>`; `list` and `check` show the pack). A storyboard triggers a clip by name and timestamp with the cue name `mi:<short-name>` (for example a word-anchored segment cue `[word, n, "mi:vine-boom", dB, dt]`, or `Shot.sfx`). Never fall back silently to a generic library sample when the owner asked for a MyInstants sound: add the real clip first (this container can download from myinstants.com).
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

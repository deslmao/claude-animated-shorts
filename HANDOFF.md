# HANDOFF: where everything stands (keep this current)

**Last updated:** 26 Nov 2026.

**Repo and branch:** `deslmao/claude-animated-shorts`, branch `claude/admiring-hopper-kbrb3d`. Never push elsewhere,
no pull requests.

**Start here:**
1. Read `CLAUDE.md` (the production rules).
2. Read `_log/DECISIONS.md` (why things are the way they are).
3. Read `_log/PROMPTS.md` (the owner's exact words, newest at the bottom).


## EPISODE 5 (time-freeze-1), PREVIEW 1 REQUESTED (29 Nov, newest): script locked (144.0 s), voices generated (never regenerate), sets/props/engine 4.5 additions built, preflight PASS, 540p preview requested (render-request.json); waiting for the owner to upload the preview (never poll). Then corrections, final 1080p render, dual export (scripts/dual-export.mjs), QA, PUBLISHING.md (not written), cover. Episode 4 final render (run 79) is with the owner: when told it finished, `node scripts/dual-export.mjs <mp4> reverse-lie-1`, QA, cover.

## EPISODE 7 POLISH PASS (1 Dec, newest): CLAUDE.md gained "Show the ACTION, not just the object" and "First-Watch Clarity". Ep7 (`ep07-mood-ring-roofs`): narrator voice `leoSarc` (stability 0.32, style 0.40), 14 narration lines (Mayor balcony line added), idioms removed, two-way $50 / tea handoff, ladder climb, scrape with falling flakes, basement peek, red-to-cyan lantern cascade, crowd march up the steps, hammer smash with sparks. Film is 134.8 s (over the 120 s guide). Final 1080p requested via `render-request.json` (never poll). Run the owner's MP4 through `node scripts/dual-export.mjs <mp4> ep07-mood-ring-roofs`, then `qa-request.json`, then covers.

## ENGINE 4.5 SFX DENSITY + ARM POSES IN (30 Nov, newest): CLAUDE.md has the high-density SFX, explain-by-prop and six-arm-pose rules for Episode 7 onward; `preflight` / `e4-pace` warn on fewer than 35 SFX, gaps over 4 s and empty-handed casts; new gestures warn / greet / shockArmsOut / handoff / holdProp (clip `poses-test`). Episode 6 final render (run 86) is with the owner; Ep4 (run 79) and Ep5 (run 83) finals too. Never poll.

## EPISODE 6 CORRECTION PASS DONE (30 Nov, newest): guards pass (0 framing failures), new lines voiced, soundtrack rebuilt (125 s), flashbacks + call-centre waves + chair/headset added, 540p preview requested. Next: owner inspects the preview, one correction pass, then the final render. Never poll.

## PENGURUCKUS ENGINE STANDARD IN (30 Nov, newest): cleanLook episodes get the 0:00 signature, always-on life, shockLines ban and three framing guards automatically. Episode 6 currently FAILS the guards (see `npm run e4-pace -- weight-of-words`): next step is its correction pass (badge scale/lift, camera distances, foreground blockers), then a new preview. Never poll.

## EPISODE 6 STEP 2 BUILT (30 Nov, newest): VO locked (112.7 s), five baked vignettes, storyboard `stories/weight-of-words.ts`, MyInstants pack, preflight PASS, 540p preview requested. Next: owner inspects the preview (frame by frame), one correction pass, then the final render. Never poll.

## EPISODE 6 PHASE 1 SCRIPT WRITTEN (30 Nov, newest): `productions/weight-of-words/script.md` awaits the owner's approval; then Step 2 (the other 4 vignettes, voices, storyboard). No audio or render yet.

## EPISODE 6 VIGNETTE 1 BUILT (29 Nov, newest): Corner Bakery Counter baked in Blender (`blender/sets/bakery_counter.py`, set `e4Bakery`, still in `productions/weight-of-words/vignettes/`). Waiting for the owner to confirm the realism before the other 4 vignettes and the final script. New rule: no recycled sets, Blender-baked only (CLAUDE.md). No audio or render requested.

## ENGINE 4.5 CLEAN LOOK READY (29 Nov, newest): every new episode from Episode 6 sets `cleanLook: true` (+ `engine45: true`); shot helpers `engine4/shots.ts`; rules in CLAUDE.md. Ep1-5 unchanged. No render requested for it.

## EPISODE 5 FINAL RENDER REQUESTED (29 Nov, newest): owner approved run 82 with 4 polish tweaks (all applied); final 1080p cloud render requested, then QA (`qa-request.json`), dual export and cover when the owner says it finished. Never poll.

## EPISODE 5 PREVIEW 3: animated Principal voice (`animPrincipal`), feet-pinned shoelaces, redesigned and pruned comic overlays; preview-3 cloud render requested. Recurring (animated) voice IDs are in CLAUDE.md. Never poll.

## EPISODE 5 PREVIEW 2 (29 Nov, newest): preview-1 QA fixes applied (script L18/L19/L27, new Principal voice, overlays, beats); preview-2 cloud render requested via render-request.json (540p, 20 chunks, publish false). Owner downloads the preview and uploads it for inspection. Never poll.

## ENGINE 4.5 DONE (29 Nov, newest): opt-in `engine45: true` (lanes, contact preflight, springPop + dialogue bob, snaps, 4 comic overlays; see CLAUDE.md "Engine 4.5 defaults"). Episodes 1-4 unchanged (preflight PASS, stills pixel-identical). Ready for Episode 5 Step 1. Episode 4 final 1080p render (run 79) is with the owner: when told it finished, run `node scripts/dual-export.mjs <mp4> reverse-lie-1`, then QA, then the cover. Never poll.

## EPISODE 4 (reverse-lie-1), FINAL 1080p RENDER REQUESTED (28 Nov, newest): preview 2 approved; PUBLISHING.md written. Next: when the owner says the render finished and uploads the MP4, run `node scripts/dual-export.mjs <mp4> reverse-lie-1` (scored + no-music), then the QA (qa-request.json), then the cover. Never poll.
## EPISODE 3 IS FINISHED (owner, 28 Nov): do not go back to it. NEW PERMANENT RULES in CLAUDE.md (Storytelling gate): the Hook & Retention Gate (OPENING QUESTION / PAYOFF in script.md, a blur-in plus SFX, one of four hook types) and the strict 1-to-1 literal action rule ([PROP] and [POSE/ACTION] per beat in shot-list.md, flag missing props in Step 1). Read both before writing any new script.

## EPISODE 3 FINAL 1080p RENDER REQUESTED (28 Nov, newest): the owner approved the preview; the 0:30 camera fix is in; PUBLISHING.md is written. Next: when the owner says the render finished and uploads the MP4, run `node scripts/dual-export.mjs <mp4> solo-leveling-1` (scored + no-music), then the QA (qa-request.json), then the cover. Release target 10:00 AM AEDT. Never poll.

## EPISODE 3 REALISM AND BLOCKING PASS (28 Nov, newest): realistic push-up / pull-up / kneel poses (figureSide plank, hang, kneel + ActorSpec.sideMode), hallway and Dex blocking, stranger cliffhanger; a 540p preview was requested; waiting for the owner (never poll). Final 1080p render, dual export, QA and PUBLISHING.md still to do after approval.

## EPISODE 3 PREVIEW-FIX PASS (28 Nov, newest): the owner's first-preview notes are fixed and a second 540p preview was requested; waiting for the owner (never poll). VO is locked (voice cache untouched); the mixed soundtrack was rebuilt for the glitch SFX. Still to do after approval: final 1080p render, dual export, QA, PUBLISHING.md, cover. Target release 10:00 AM AEDT.

## EPISODE 3 (solo-leveling-1), STEP 2 DONE (28 Nov, newest): script locked (427 words, 2:29), voices generated (never regenerate), SFX/beds generated, props/sets/motion built, preflight PASS, 540p preview requested (render-request.json); waiting for the owner to upload the preview (never poll). Then corrections, final 1080p render, dual export, QA, PUBLISHING.md (not written yet), cover. Target release 10:00 AM AEDT.

## EPISODE 3 (solo-leveling-1), Step 1 done (28 Nov): script.md + shot-list.md written in productions/solo-leveling-1/, WAITING FOR THE OWNER'S THUMBS-UP before audio masters, builds and the 540p preview. Episode 2's final render is still pending on the owner's side (never poll).

## EPISODE 2 FINAL RENDER RE-REQUESTED (28 Nov, newest): four last framing tweaks done, PUBLISHING.md written (productions/kd-talent-1/publish/), final 1080p render requested again. After it finishes: dual export (scripts/dual-export.mjs), then the QA. Never poll.

## EPISODE 2 FINAL RENDER REQUESTED (28 Nov, newest): the owner approved the preview; defender-in-front and the coin-toss ending are done; the full-resolution cloud render was requested (render-request.json, preview false, publish false). Next: when the owner says the render finished, request the QA (qa-request.json). Never poll.

## EPISODE 2 PREVIEW-FIX PASS (28 Nov, newest): the owner's 540p notes (overlaps, bench, swish/dunk, expressions, shoulder lift) are fixed and a new 540p preview was requested; waiting for the owner (never poll). Same locked-audio workflow as below.

## EPISODE 2 MOTION PASS (28 Nov, latest): the Motion Pass is built and the 540p preview was requested (render-request.json). Shot list is now 37 shots (split lines are separate narration slices); ball/motion code in engine4/motion.ts + ball.ts; sets in engine4/rooms.ts. Locked masters intact; after any edit run `npm run sound -- kd-talent-1`, diff the cue sheet against the committed one, and copy back the locked mp3/cues from git. Waiting for the owner to upload the preview (never poll).

## EPISODE 2 UPDATE (28 Nov, later): the shot list is written and committed, the realism pass is built, the realism pass was APPROVED and the 540p preview was requested (render-request.json); waiting for the owner to upload the preview (never poll). The audio masters are LOCKED (eec89324… / 969852de…): never rebuild the mp3s; after a storyboard edit run `npm run sound -- kd-talent-1`, check the cue sheet is identical to the committed one, then `git checkout` the two mp3s. Next step when approved: commit `render-request.json` for `Short-kd-talent-1` (preview true, chunks 20, publish false), give the run URL, stop.

## EPISODE 2 (kd-talent-1), Phase A, 28 Nov 2026: READ THIS FIRST
- **"The Day I Stole Kevin Durant's Talent"** (`productions/kd-talent-1/`). Engine 4, opt-in. **Waiting for the owner's approval of the audio and the contact sheet** before the real shot list, any preview, or any render (never poll Actions).
- Built: two procedural sets (`engine4/court.ts` street court with `day` and `night` = 5 AM dawn + rain; `engine4/arena.ts` Thunder arena with `interior` = game and `interiorCool` = tunnel), characters (`kd`, `coach`, `leoJersey`, `kidA-D`, `defA-C` in `themes/e4/index.ts`; opt-in `Look.jersey` number in `characters/figure.ts`), items (`basketball`, `clipboard`), four hero props (`engine4/heroProps.ts`: signedBasketball, viralPhone, tvNewsSlump, arenaScoreboard), voices `kdKD`, `kdCoach`.
- Audio: `npm run sound -- kd-talent-1`: the owner's tightened script (2:28), **Morning Mood** (permanent signature, no generated score), a sad piano layer (`kdtalent1_piano`) from "My arms felt heavy" to the buzzer, dead silence + sub hit on "buzzer", Morning Mood back on "Swish." (`jump: 42`). Masters in `productions/kd-talent-1/audio/`. Waiting for the owner's "go" for the real shot list.
- The storyboard `stories/kd-talent-1.ts` is an audio-first placeholder (one camera per line); `stories/kd-test.ts` makes the contact-sheet frames. After approval: write the real shot list (inserts, bird's-eye, low/high angles, 1.5-2 s cuts), then a 540p cloud preview.
- Engines 1-3 and `productions/in-my-world-2/` untouched (Episode 1 masters hashes unchanged, library test intact).

## Status, 26 Nov 2026 (older)
- **The direction is "Everyday Impossible"** (`productions/research/next-direction-2026-11-24.md`). GTA is dropped; the
  GTA Ep 1 video is finished (`productions/gta-gf-1/`), and Ep 2 is on hold.
- **First story:** The Friday Pizza, a screenplay awaiting the owner's approval (`productions/friday-pizza/screenplay.md`).
  Open point: it has two short flashbacks, and the new framework says zero.
- **Engine 4, Episode 1: "In my world, the highest number wins every argument"** (`productions/in-my-world-2/`: script.md, shot-list.md, audio/, headstand-test.mp4). Script, voices (Leo
  `7g0kmMsyK30rO4fU1Sli`), props and the headstand are built and committed; the owner's viral SFX pack is in `animation-studio/assets/sfx/viral/`. **27 Nov: the owner reviewed the first 540p preview and asked for a cinematography upgrade (triangle staging, OTS / low / high angles, eyes in the upper-middle third, night Beat 2, hidden number in Beat 4, pancake + hands inserts). It is committed; a 6-frame contact sheet is with the owner; the owner gave the go after three polish fixes; the owner approved preview 2; the FINAL 1080p render is requested (render-request.json); next: QA (qa-request.json) and the dual export. Earlier: waiting for the final "go" before the cloud
  preview render** (commit `render-request.json` with `preview: true`, `chunks: 20`, `publish: false`; then give the run URL and STOP, never poll). Dual export: `node scripts/dual-export.mjs <render.mp4> in-my-world-2`.
- **Never poll GitHub Actions** (CLAUDE.md): give the run URL and stop.

## The channel in one paragraph
Thinkora makes animated POV horror/mystery Shorts: an everyday situation, then a twist, ending on "what would you do?"
where the comments decide the next part. The owner is under 18, in GMT+11, and posts without a VPN in weekday windows
3:30–5:30 and 8:00–9:30. The main series is **"Don't Eat It"** (Bug, the kitchen, the double "Mum"). Part 1 got 13.5K
views on Instagram, and on YouTube 71% stayed to watch.

## How to make a video (short version)
- **Pipeline:** `animation-studio/`, run `npm run short -- <id> --until approval|narration|checks`.
- **Approval:** the owner approves the viewer script, then `--approve-narration <chars>`.
- **Before any render request:**
  - `--until checks`;
  - `npx tsc --noEmit` (CI fails on unused locals);
  - half-scale stills (`REMOTION_GL=swangle node scripts/stills.mjs Short-<id> <prefix> <frames> 0.5`, then
    `rm -rf /tmp/remotion-webpack-bundle-*`).
- **Render:** commit `render-request.json` (`chunks 20`, `preview true|false`, `publish false`). The workflow only
  starts when that file changes.
- **QA:** after a final, commit `qa-request.json`:
  - `frames` = the composition's real frame count;
  - `seams` = floor(i × frames / 20);
  - `keep` = `productions/<id>/final/Short-<id>.mp4`.
- **QA flags:** the QA run usually shows "failure" for benign flags (blinks or still shots read as duplicates, plain
  walls read as near-blank). Re-render the flagged frames as stills and explain them in `productions/<id>/final/QA-REPORT.md`.
- **Timing table:** copy the scratchpad's `dur.ts` to `scripts/_dur.ts`, bundle it with esbuild, then
  `node out/_dur.mjs <id>`. If the scratchpad is gone, rewrite it: compile the storyboard and print each shot's length.
- **Score:** Eleven Music plans live in `sound/samples/music/<name>.json` (sections ≥ 3,000 ms that sum to the
  timeline). Generate with `python3 sound/samples_fetch.py`. Always use a **new file name** (protected assets are
  additions only).

## Productions: status
| ID | What | State | Next |
|---|---|---|---|
| `breakfast-text` | Don't Eat It, Part 1 | published | — |
| `night-train` | The Last Train | v1 published (scream hook, run 50). **v3 DONE:** reflection hook, 63 s, final run 60 QA'd as publishable (`productions/night-train/final/QA-REPORT.md`) | the owner posts v3 as a NEW upload and unlists the old one; compare its stayed-to-watch with v1's 40–51% |
| `six-seven` | 6 7 | final run 54 QA'd, publishable | the owner posts; check its stayed-to-watch against breakfast's 71% |
| `gta-gf-1` | GTA 6, Explained to Your Girlfriend, Ep 1 (Gordon and Lucy; Blender Miami plates + engine cast), 53.9 s | **DONE.** Final run 64, full QA passed with no flags, MP4 in the repo (`productions/gta-gf-1/final/Short-gta-gf-1.mp4`); publishing package in `publish/` | the owner posts; Ep 2 from `productions/research/gta6-episode-ideas.md`, using the STUDY.md §7 script recipe |
| `breakfast-2` | Don't Eat It, Part 2 | **DONE.** v4 final run 59, full QA passed, MP4 in the repo (`productions/breakfast-2/final/Short-breakfast-2.mp4`), 1:09 | the owner posts (Instagram first); after 24–48 h, read the comments for Part 3 (A · HANG UP / B · STAY ON THE LINE) |

No follow-ups are scheduled.

## Miami / GTA-style look (design phase, 23 Nov)
- **The world:** `blender/miami/miami.py` (headless Blender 4.0 Eevee; `blender -b --factory-startup -P
  blender/miami/miami.py -- <street|beach|motel> out.png [scale]`). Needs `apt-get install blender libegl1
  libegl-mesa0 libgl1-mesa-dri`.
- **The cast:** `animation-studio/src/studio/characters/miami.ts` (Gordon and Lucy). Sheet: the
  `CharacterSheet` page `miami` (`miami-cut` = transparent). Cut-outs in `blender/miami/cast/`.
- **Stills:** `productions/miami-look/` (v1 and v2). The next look gaps: denser props, finer asphalt, characters lit
  more like the scene.
- **Engine opt-ins for the STUDY.md grammar:** `alive: true`, `captionStyle: "short"`, `transition: "dissolve"`.
- **The cast names:** Gordon and Lucy (owner, 23 Nov). The third dressing pass is approved (v3 stills).
- **Poly Haven is now allowed** on the Default environment (`polyhaven.com`, `dl.polyhaven.org`, `api.polyhaven.com`).
  **v4 done:** Poly Haven textures, a real sky and real plants are in (`blender/miami/ASSETS.md`; fetch with
  `python3 blender/miami/assets_fetch.py`, needs `python3-numpy`). Stills: `productions/miami-look/still_v4_*`.
  Half-scale Eevee takes about 4.5 min per still here. **Waiting on the owner:** approval of the v4 look.

## Open owner requests
1. **STUDY.md:** done from 5 of the 10 Shorts the owner uploaded on 23 Nov (`STUDY.md`). Waiting for the other 5, plus
   a turn to count. The main findings:
   - their picture is never still (1.5–5% still frames, against our 40%);
   - 5-frame dissolves and ~16-frame camera moves;
   - captions of 1–2 words at 70% of the height;
   - sets 1.3–2.4× as detailed;
   - a walk step of ~10 frames.

   **Proposed next step (not approved yet):** apply items 1–3 of its "What this suggests" list in the engine as opt-ins.
2. **Blender Phase 2.** Phase 1 is done (`docs/blender/PHASE1-INVESTIGATION.md`). The proposed next step is a
   `workflow_dispatch` Blender benchmark workflow (official LTS, one representative 3 s shot, three engines, full
   resolution). Wait for the owner's go-ahead.
3. **Part 3 of Don't Eat It** comes after Part 2 has been out about 24–48 hours. It opens on the most-liked answer:
   A · HANG UP or B · STAY ON THE LINE.

## Logs
- **`_log/PROMPTS.md`:** every owner prompt, word for word. Rebuilt from the transcript on 23 Nov; append each new
  prompt.
- **`_log/DECISIONS.md`:** append each decision with its date and reason.

## Episode 8 "The 5-Minute Lag Mage" (Engine 5.0) - state on 3 Dec 2026
- **Locked:** the five environments (`blender/engine5/environments/`), 3D Leo, `episodes/ep08-lag-mage/audio.wav` + `shot_timings.json` (16 shots, 139.5 s, 4185 frames at 30 fps), the 16-panel staging sheet `ep08-staging-sheet.jpg`.
- **Scene:** `ep08.py` + `ep08_lib.py` (builds only the environments a frame range needs; `--start-frame/--end-frame/--engine/--res/samples=`). Shot plan: `shot-list.md`, `script.md`.
- **Render:** a 480x854 EEVEE preview runs on GitHub Actions (`render-engine5-request.json`, run 46827039787, ~3-4 h, artifact `output-mp4`). Full quality (1080x1920): run `episodes/ep08-lag-mage/render_local.ps1` on a GPU PC (Blender 4.0.2 + ffmpeg), or raise width/height/chunks in the request file (about 60 chunks).
- **Known weak spots (hero frames only; motion never reviewed):** Leo is below 40% in wide shots, shot 3 soot patches are rough, shot 16 grin unseen. Review the preview before the final render.
- **Rules learned:** never cancel or replace the owner's running Actions render without asking.

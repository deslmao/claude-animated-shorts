# Episode 7: "The Mood-Ring Roofs" (viewer script)

Status (1 Dec 2026): polish pass after the 540p preview: sarcastic VO regenerated (134.8 s), action beats built, soundtrack (137 cues), preflight PASS; final 1080p requested.
Format: 1080x1920, Engine 4.5 clean look. Length 2:15 (134.8 s). The owner's polish pass added a clarity rewrite, the Mayor's balcony line, the post-clue question and a slower sarcastic delivery, so it runs 20 s over the first cut and about 15 s over the 120 s guide.

**OPENING QUESTION:** Why did the Mayor's roof lantern stay bright blue (cyan) while he screamed in my dad's face?
**PAYOFF:** The lanterns never read anyone's mood: the Mayor flips them himself from a basement switchboard to hit a $6,000 Friday quota. Leo flips every roof back to cyan and wires a red bulb to the Mayor's own microphone, so the whole town hears him confess.

## Colour coding (hard)
- **Cyan `#00E5FF`** = calm / safe roofs and the Calm-Down Tea. **Red `#FF2A2A`** = angry / fined roofs. The roof lantern bulbs are the live prop `roofLantern` (a big additive halo, so every 0.5 s cut reads).
- Locations: pastel storybook street (peach, butter, mint, lilac, pink), Dad's warm brick bakery, the Mayor's cold slate and gold mansion, his teal-and-brass cellar.

## Lighting arc
Sunny storybook (Act 1, `light: day`) -> overcast and night blue (Act 2, `light: night`; the rooftop, the cellar and the balcony run cold) -> warm golden hour (the payoff, `light: interior`).

## First-Watch Clarity check (1 Dec 2026): lines rewritten, and why
- "Everyone here walks on eggshells" (idiom) -> "So nobody here is allowed to get mad." (literal rule).
- "Stub your toe on a brick? Smile and say thank you, brick." (odd, needs a logic jump) -> "Drop your ice cream? Smile! Someone steps on your shoe? Say thank you!" (two everyday cases the viewer already knows).
- "comes knocking" (idiom) -> "shows up".
- "Red roof? Pay the fine, then buy the Tea" (compressed, two steps hidden) -> "If your roof turns red, you pay a five hundred dollar fine, and the only way to turn it back blue is buying the Mayor's... fifty-dollar Calm-Down Tea." (the cause, the cost and the only fix, in order).
- "strutted over" (word a 10-year-old may not know) -> "walked over with his hand out for the money".
- "Blue paint flaked off" (no cause) -> "Turns out it was blue paint all along, not his light." (says what the viewer just saw means).
- "bragged from his balcony about keeping the peace" (told, not shown) -> "Next morning, the Mayor stood on his balcony." then the Mayor says it himself: "We need to keep the peace! Control your moods!"
- "empty his vault, penny by penny" (idiom) -> "give back every coin in his vault".
- New rhetorical question after "Blue." so the viewer is led through the clue: "So I thought: how is it still blue when the Mayor is screaming? This isn't normal."

## The narration (Leo, sarcastic delivery: stability 0.32, style 0.40; the Mayor speaks two lines)
1. Every roof in town has a glowing lantern. Get angry, it turns red, and you owe the Mayor five hundred dollars. So why did the Mayor's lantern stay bright blue while he screamed in my dad's face?
2. So nobody here is allowed to get mad. Drop your ice cream? Smile! Someone steps on your shoe? Say thank you! Or the Peace Patrol shows up.
3. If your roof turns red, you pay a five hundred dollar fine, and the only way to turn it back blue is buying the Mayor's... fifty-dollar Calm-Down Tea. My dad's the town electrician, and even he's banned from the lanterns. Never touch the Mayor's wires, Leo. I didn't care. Until Friday.
4. Every Friday at five, a garbage truck honks. Click! Half our street flashed red, including Dad's bakery. The Mayor walked over with his hand out for the money. Dad wasn't even angry. Then the Mayor screamed right in his face.
5. Dad handed over our rent money. But I wasn't watching the Mayor. I was watching his mansion roof. Bright. Glowing. Blue. So I thought: how is it still blue when the Mayor is screaming? This isn't normal.
6. That night, I climbed onto his roof and scraped the lantern. Turns out it was blue paint all along, not his light. Underneath, a cheap flashlight. Through his basement window: a switchboard labeled with every street, and a ledger. Friday quota: twelve red roofs, six thousand dollars. The lanterns never read our moods. He flipped the switches himself.
7. Next morning, the Mayor stood on his balcony.
8. **Mayor:** We need to keep the peace! Control your moods!
9. I slipped into his basement and slammed the master switch. Every roof snapped back to blue. Then I climbed up, scraped off his fake paint, and wired a red bulb to his microphone.
10. The Mayor stared at the blue roofs, grabbed his mic, and screamed:
11. **Mayor:** WHO TOUCHED MY SWITCHES?!
12. And his own roof blazed red. *(music cuts at "red."; the alarm sting is trimmed to 0.7 s so nothing plays inside the silence)*
13. *(1.5 s of dead silence)* The whole town heard.
14. Nobody feared a red roof anymore. The town marched up his steps and made him give back every coin in his vault. By sunset the switchboard was smashed, and for the first time in years, nobody had to fake a smile.

## Action beats (the "Show the ACTION" rule): what physically moves
- **Tea handoff (about 0:28-0:32):** the sad neighbour holds out a $50 bill (`bill50`, `ka-ching`); the Peace Patrol officer takes it, then hands back a tiny cyan tea bottle (`teaBottle`, `pop`); the neighbour ends holding the bottle.
- **Climb (twice):** Leo climbs the roof ladder rung by rung (a footfalls `walk`, airborne, seen from behind) and steps onto the roof.
- **Scrape:** the arm alternates between the chest and the lantern with the scraper in hand; the lantern's paint peels away and cyan flakes fall, revealing the cheap flashlight (`scrape` state).
- **Basement peek:** Leo walks along the wall outside, stops at the barred basement window and leans in; we see his shocked face from inside, then the switchboard.
- **Lanterns:** after the master switch every roof flips red to cyan one by one (a pop each), left to right.
- **March:** the crowd climbs the mansion steps toward the camera with a walking bounce, angry faces, pointing and fists up.
- **Smash:** Leo swings the hammer three times at the switchboard; each hit has a hammer SFX, a spark burst, a camera shake and an impact pop; the broken pieces land on the floor.

## Chekhov's guns and clue callbacks (plant -> payoff; the same SFX file both times)
| Clue | Plant (Act 1/2) | Payoff (Act 3) | Signature SFX |
|---|---|---|---|
| The lantern changes colour when you are "angry" | L1: a roof snaps red; L2-L3 the rule | L7: every roof snaps back to cyan with the master switch; L10 the Mayor's own roof blazes red | `mi:buzz-click` (the SAME clip in every act) |
| Money changes hands | L1 "five hundred dollars", L3 the fine and the tea, L5 the rent | L12 the Mayor hands the vault back | `mi:ka-ching` (the same clip) |
| The cyan paint | L3: a bucket of cyan paint by the locked shed behind the mansion (the aerial shot) | L6/L7: the paint flakes off the glass | `mi:glass-scrape` (the same clip) |
| "Never touch the Mayor's wires, Leo" | L3 Dad's `warn` pose | L7 Leo touches them | `mi:electric-zap` |
| The Mayor's mic | L7 wired | L9-L10 the red bulb | `mi:mic-feedback` |
The 2 s callback flashback (L6, "The lanterns never read our moods"): the exact Act 2 low-angle shot of the roofs snapping red, with the memory grade and the same `buzz-click`.

## "Dice World" quality-bar check (one line each)
1. Hook 0-5 s: a rule plus an unfairness (the Mayor's lantern stays cyan while he screams). 2. Innocent anchor: Leo protects his dad's bakery rent. 3. Twist built on logic: the lanterns were never mood-reading, the Mayor flips them, so Leo can flip them. 4. Triple Chekhov (the paint bucket / the red bulb / the money). 5. Poetic justice: the Mayor is caught by his own microphone and his own lantern. 6. False beat: the 1.6 s silence. 7. Bird's-eye establishing, low power angles up at lanterns, a window shot (the cellar), a flat-lay ledger, motivated tracking. 8. Lighting is the plot (sunny -> overcast -> golden). 9. Active blocking: all six arm poses. 10. Readable faces. 11. No fluff.

## Arm poses on their beats
`point` (the Mayor at Dad, at the red roof), `holdProp` (the Mayor at the mic, Dad with his mug, Leo with the scraper / bulb), `warn` (Dad: "Never touch the Mayor's wires"), `wave` (the Mayor on the balcony), `greet`, `shockArmsOut` (the neighbour kicking the brick, the Mayor frozen), `handoff` (the Patrol taking the fine, Dad paying the rent).

# Episode 7 vignettes (Blender-baked, Episode 1's pipeline)

Rebuild one: `blender -b --factory-startup -P blender/sets/<name>.py -- <out_dir> bake,export 2048 96` (about 3 minutes each; textures from `blender/sets/assets/ep6` + `python3 blender/sets/ep7_assets.py` for the sky, signs and switch labels), then copy `<name>.glb` and `<name>_lm.exr` to `animation-studio/public/e4/<name>/`.

| Vignette | Script | Set id | Lights |
|---|---|---|---|
| Main Street (day and red = two lighting states) | `blender/sets/mainstreet.py` | `e4MainStreet` | `day` sunny, `night` overcast, `interior` golden |
| Dad's Bakery exterior | `blender/sets/bakeryext.py` | `e4BakeryExt` | `day` / `night` / `interior` |
| The Mayor's Rooftop (night) | `blender/sets/rooftop.py` | `e4Rooftop` | moonlit |
| The Mayor's Basement Switchboard | `blender/sets/switchboard.py` | `e4Switchboard` | one cold state + a warm desk lamp |
| The Mayor's Balcony and Plaza | `blender/sets/plaza.py` | `e4Plaza` | `day` / `night` / `interior` |

The roof lantern bulbs (cyan, red, flashlight, paint) are the live prop `roofLantern`; the baked sets hold only the glass housings. Footprints of furniture and walls an actor must not stand inside are in `engine4/guards.ts` (`BLOCKERS`).

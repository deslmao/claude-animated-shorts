# Episode 6 vignettes (Blender-baked)

Rule: every vignette is modelled, textured and lightmap-baked in Blender with Episode 1's pipeline (`blender/sets/*.py`), exported as `.glb` + `.exr` into `animation-studio/public/e4/<set>/`, loaded by `animation-studio/src/studio/engine4/<set>.ts`. No live procedural three.js rooms, no recycled school sets or Episode 1's kitchen.

| Vignette | Script | Set id | Status |
|---|---|---|---|
| Corner Bakery Counter | `blender/sets/bakery_counter.py` | `e4Bakery` | built and baked (test still: `bakery-counter-verification.jpg`; test clip `bakery-test`) |
| Dim Apartment Porch | `blender/sets/porch.py` | `e4Porch` (light `night` = night) | built and baked 30 Nov |
| Rainy Bus Stop | `blender/sets/busstop.py` | `e4BusStop` (live rain) | built and baked 30 Nov |
| Late-Night Call Center Cubicle | `blender/sets/callcenter.py` | `e4CallCenter` | built and baked 30 Nov |
| Golden-Hour Balcony | `blender/sets/balcony.py` | `e4Balcony` (light `interior` = golden hour, `night` = cold dusk) | built and baked 30 Nov |

Rebuild: `blender -b --factory-startup -P blender/sets/bakery_counter.py -- /tmp/bk bake,export 2048 96` (about 3.5 min on 4 CPU cores), then copy `bakery_counter.glb` and `bakery_counter_lm.exr` to `animation-studio/public/e4/bakery/`.

The four new vignettes share `blender/sets/bake_kit.py` (materials, helpers) and `bake_tail.py` (join, UVs, Cycles lightmap, glTF export); textures come from `assets_fetch_ep6.py` (Poly Haven CC0) and `ep6_decals.py` (skies, sign, slips, notebook). Rebuild one: `blender -b --factory-startup -P blender/sets/<name>.py -- /tmp/out bake,export 2048 96`, then copy `<name>.glb` and `<name>_lm.exr` to `animation-studio/public/e4/<name>/`. Live side: `engine4/bakedSets.ts`.

# Engine 5.0 Environment Realism & Variety Test

Five reusable EEVEE environment modules in `blender/engine5/environments/` (`courtyard`, `classroom`, `hallway`, `tunnel`, `arena`), each built on the shared toolkit `common.py`:
procedural PBR materials (`pmat`: Noise / Brick / Voronoi / Wave / Checker with bump, colour variation and roughness breakup), bevelled architectural primitives (`box`, `cyl`, `arch`, `column`),
merged-mesh crowds, grass and banners, lights (`sun`, `point`, `spot`, `area`), a sky gradient and a volumetric haze box.

Each module exposes `build(scene) -> {leo, cam, leo_fill, volume, exposure?}` and `env_test.py` places the locked 3D Leo in it and renders one EEVEE still (480x854).

```
./run.sh                    # all five at 64 samples -> out/env_*.png + out/env-test-sheet.jpg
./run.sh samples=24 arena   # one set, quick
```

| Set | Light | Layers |
|---|---|---|
| courtyard | golden-hour low sun (long shadows) vs cool sky fill, warm lamps behind the colonnade | barrel + foliage / dummies, walls, rack / colonnade, hedges, trees |
| classroom | sunbeams through arched windows (volumetric) vs cool window fill, warm candles | desk + chair / desks, books, candles / chalkboard runes, potion shelves, rafters |
| hallway | cool tube lights vs one warm classroom doorway | bin + open locker door / lockers, boards / end doors |
| tunnel | dark damp vault vs bright backlit stadium, warm sconces | crates, rib / portcullis, Leo / stadium |
| arena | warm late sun, backlit crowd, flaming braziers | brazier / arena floor, braziers / barrier wall, snack stand, tiers, banners |

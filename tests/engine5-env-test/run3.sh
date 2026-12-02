#!/bin/bash
# Verification pass: classroom, hallway, arena -> out/env-verify-sheet.jpg   usage: run3.sh [samples=48]
cd "$(dirname "$0")"; S=${1:-samples=48}
for e in arena classroom hallway; do blender -b --python env_test.py -- --env $e $S 2>&1 | grep -E "Error:|Traceback|File \"|DONE"; done
cd out; ffmpeg -loglevel error -y -i env_classroom.png -i env_hallway.png -i env_arena.png -filter_complex hstack=3 -q:v 2 env-verify-sheet.jpg; echo "wrote out/env-verify-sheet.jpg"

#!/bin/bash
# Renders the 5 environment stills (EEVEE) with the locked 3D Leo and stitches env-test-sheet.jpg.   usage: run.sh [samples=64] [envs...]
cd "$(dirname "$0")"; S=${1:-samples=64}; shift; ENVS=${@:-courtyard classroom hallway tunnel arena}
for e in $ENVS; do blender -b --python env_test.py -- --env $e $S 2>&1 | grep -E "Error:|Traceback|DONE"; done
cd out; ffmpeg -loglevel error -y $(for e in courtyard classroom hallway tunnel arena; do printf -- "-i env_%s.png " $e; done) -filter_complex "hstack=5" -q:v 2 env-test-sheet.jpg; echo "wrote out/env-test-sheet.jpg"

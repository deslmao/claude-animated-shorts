#!/bin/bash
# 10 s camera-system test (Workbench playblast): renders frames then stitches out/engine5-camera-test.mp4.  usage: run.sh [--start-frame a] [--end-frame b] [--engine BLENDER_WORKBENCH]
set -e; cd "$(dirname "$0")"; mkdir -p out/frames
blender -b --python camera_test.py -- --out out/frames "$@" 2>&1 | grep -E "Traceback|Error:|^Time:" | tail -2
ffmpeg -loglevel error -y -framerate 30 -i out/frames/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 out/engine5-camera-test.mp4 && echo "wrote out/engine5-camera-test.mp4"

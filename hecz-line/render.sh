#!/bin/bash
# Draws the train ride in ../assets. Needs Blood 0.0.28, Python with Pillow, and ffmpeg.
set -e
cd "$(dirname "$0")"
jobs=${JOBS:-$(nproc)}
frames=360
mkdir -p frames
python signs.py
blood build -o hecz_line.exe
for i in $(seq 0 $((jobs - 1))); do
  ./hecz_line.exe 800 400 36 $frames "$i" "$jobs" signs.rgb frames &
done
wait
ffmpeg -v error -y -framerate 20 -start_number 10000 -i frames/%d.ppm \
  -c:v libwebp_anim -quality 30 -compression_level 6 -loop 0 ../assets/hecz-line.webp

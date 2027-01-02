#!/bin/bash
# Draws both pictures in ../assets: the moving ride and the still.
# Needs Blood 0.0.28, Python with Pillow, ffmpeg and a bold font for the signs.
# The font is Arial Bold (arialbd.ttf) unless SIGN_FONT names another file.
set -e
cd "$(dirname "$0")"
jobs=${JOBS:-$(nproc)}
frames=360
mkdir -p frames/still
rm -f frames/*.ppm frames/still/*.ppm
python signs.py
blood build -o hecz_line.exe

pids=()
for i in $(seq 0 $((jobs - 1))); do
  ./hecz_line.exe 800 400 36 $frames "$i" "$jobs" signs.rgb frames &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
ffmpeg -v error -y -framerate 20 -start_number 10000 -i frames/%d.ppm \
  -c:v libwebp_anim -quality 30 -compression_level 6 -loop 0 ../assets/hecz-line.webp

# The still is the Hornblower stop, two thirds of the way round.
./hecz_line.exe 1600 800 36 $frames 240 $frames signs.rgb frames/still
ffmpeg -v error -y -i frames/still/10240.ppm -c:v libwebp -quality 82 ../assets/hecz-line-still.webp

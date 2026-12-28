#!/usr/bin/env bash
# encode.sh FONT_DIR OUTPUT_NAME: render the prepared footage in chunks, join them, add sound, make the 1080p copy
set -euo pipefail; cd "$(dirname "$0")"; export SCALE=2; N=$(python3 -c "from edl import N;print(N)"); C=8; mkdir -p work/ch; : > work/ch/list.txt
for i in $(seq 0 $((C-1))); do echo "file $i.mp4" >> work/ch/list.txt; echo "$((N*i/C)) $((N*(i+1)/C)) 1 work/ch/$i.mp4"; done | xargs -P4 -L1 python3 render.py "$1"
ffmpeg -y -v error -f concat -i work/ch/list.txt -i work/mix_n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart "$2_4K.mp4"
ffmpeg -y -v error -i "$2_4K.mp4" -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -crf 16 -maxrate 25M -bufsize 50M -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart "$2_1080p.mp4"

#!/usr/bin/env bash
# 2160x3840 version. Run build.sh first (audio), then: render4k.sh MEDIA_DIR FONT_DIR RVM_MODEL.onnx [skip-prep]
set -euo pipefail; cd "$(dirname "$0")"; export SCALE=2; mkdir -p work/ch
if [ -z "${4:-}" ]; then
  python3 -c "from edl import *;print(*[s['id'] for s in SEG],sep='\n')" | xargs -P4 -n1 python3 prep.py "$1" "$3"
  ffmpeg -y -v error -ss 1.5 -i "$1/c726.mp4" -frames:v 1 work/p.png; python3 pot.py
fi
N=$(python3 -c "from edl import N;print(N)"); C=8; : > work/ch/list.txt
for i in $(seq 0 $((C-1))); do echo "file $i.mp4" >> work/ch/list.txt; echo "$((N*i/C)) $((N*(i+1)/C)) 1 work/ch/$i.mp4"; done | xargs -P4 -L1 python3 render.py "$2"
ffmpeg -y -v error -f concat -i work/ch/list.txt -i work/mix_n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart Aadi_Bazaar_Bilaspur_Reel_v5_4K.mp4

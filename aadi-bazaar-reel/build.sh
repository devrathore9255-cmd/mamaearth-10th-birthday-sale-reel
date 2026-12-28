#!/usr/bin/env bash
# build.sh MEDIA_DIR SONG.wav FONT_DIR RVM_MODEL.onnx  (MEDIA_DIR holds the clips as c711.mp4 ... c757.mp4)
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work/f
python3 -c "from edl import *;print(*[s['id'] for s in SEG],sep='\n')" | xargs -P4 -n2 python3 prep.py "$1" "$4"
ffmpeg -y -v error -ss 1.5 -i "$1/c726.mp4" -frames:v 1 -vf scale=1080:1920 work/p.png; python3 pot.py
python3 audio.py "$1" "$2"; G=$(ffmpeg -i work/mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print -14-$2}')
ffmpeg -y -v error -i work/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=0,aresample=48000" work/mix_n.wav
P=(); for k in 0 1 2 3; do python3 render.py "$3" $k 99999 4 & P+=($!); done; for p in "${P[@]}"; do wait "$p"; done
ffmpeg -y -v error -framerate 30 -i work/f/%05d.jpg -i work/mix_n.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 20 -maxrate 12M -bufsize 24M -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart Aadi_Bazaar_Bilaspur_Reel_v4.mp4

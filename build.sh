#!/usr/bin/env bash
# Builds Export/Mamaearth_10th_Birthday_Sale_Reel.mp4. Rendering resumes where it stopped; delete work/final to start over.
set -euo pipefail; cd "$(dirname "$0")"; . venv/bin/activate; mkdir -p work Export
python audio.py                                   # work/mix_raw.wav + web/lips.json
(cd web && exec python3 -m http.server 8123 >/dev/null 2>&1) & SRV=$!; trap 'kill $SRV' EXIT; sleep 1
cd web; P=(); for i in 0 1 2 3; do node render.js 1 ../work/final $((i*338)) $((i==3?1350:(i+1)*338)) 1 auto & P+=($!); done
for p in "${P[@]}"; do wait "$p"; done; cd ..
ffmpeg -y -v error -framerate 30 -i work/final/%05d.jpg -i work/mix_raw.wav \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 16 -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" \
  -c:a aac -b:a 256k -t 45 -movflags +faststart Export/Mamaearth_10th_Birthday_Sale_Reel.mp4

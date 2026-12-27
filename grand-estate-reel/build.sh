#!/usr/bin/env bash
# build.sh CLIP_DIR RVM_ONNX — footage prep, frames, audio, final MP4. Needs python (requirements.txt), node + Playwright, ffmpeg.
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work ../Export web/fonts
R=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s web/fonts/Anton.ttf ] || curl -fsSL -o web/fonts/Anton.ttf $R/anton/Anton-Regular.ttf
[ -s web/fonts/InterTight.ttf ] || curl -fsSLg -o web/fonts/InterTight.ttf "$R/intertight/InterTight%5Bwght%5D.ttf"
[ -s web/fonts/Caslon.ttf ] || curl -fsSLg -o web/fonts/Caslon.ttf "$R/librecasloncondensed/LibreCaslonCondensed%5Bwght%5D.ttf"
P=(); python prep.py "$1" "$2" C D2 D1 E1 & P+=($!); python prep.py "$1" "$2" A F M1 & P+=($!); python prep.py "$1" "$2" B G E2 M2 M3 H & P+=($!); for p in "${P[@]}"; do wait $p; done
rm -rf work/out; P=(); for i in 0 1 2 3; do node render.js work/out $((i*256)) $(((i+1)*256)) & P+=($!); done; for p in "${P[@]}"; do wait $p; done
python audio.py "$1"
ffmpeg -y -v error -framerate 30 -i work/out/%05d.jpg -i work/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset fast -crf 17 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart ../Export/Grand_Estate_Reel.mp4

#!/usr/bin/env bash
# build.sh MEDIA_DIR SONG.wav FONT_DIR  (MEDIA_DIR holds the clips as c711.mp4 ... c757.mp4)
# Renders a 2160x3840 master, then scales it down for the 1080x1920 file.
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work/ch; export SCALE=2; O=Aadi_Bazaar_Bilaspur_Reel_v6
python3 hlg_lut.py
python3 -c "from edl import *;print(*[s['id'] for s in SEG],sep='\n')" | xargs -P4 -n1 python3 prep.py "$1"
ffmpeg -y -v error -ss 1.5 -i "$1/c726.mp4" -frames:v 1 -vf "scale=in_color_matrix=bt2020:in_range=tv:out_range=pc,format=gbrp16le,lut3d=work/hlg709.cube:interp=tetrahedral,format=rgb24" work/p.png; python3 pot.py
python3 audio.py "$1" "$2"; G=$(ffmpeg -i work/mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print -14-$2}')
ffmpeg -y -v error -i work/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=0,aresample=48000" work/mix_n.wav
./encode.sh "$3" $O

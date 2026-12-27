# The Grand Estate reel

33-second vertical (1080 × 1920, 30 fps) venue reel cut from phone clips, with word-synced kinetic text: gold headlines behind the presenter, curved text, blurred slides, cards with a cursor, flash and whip transitions, and synthesised music and sound effects.

`./build.sh CLIP_DIR rvm_resnet50_fp32.onnx` writes `../Export/Grand_Estate_Reel.mp4`. The clips and the finished video are not stored in git. The matting model is on the [Robust Video Matting releases page](https://github.com/PeterL1n/RobustVideoMatting/releases/tag/v1.0.0).

| File | What it does |
| --- | --- |
| `edl.json` | Shot list: clip, in point, length, speed, brightness; voice line placement |
| `prep.py` | Decode, HDR to SDR, grade, cut the presenter out |
| `web/scenes.js` | Text, timing, camera moves, transitions |
| `web/engine.js` | Text animations and frame compositor |
| `audio.py` | Voice clean-up, music, sound effects, mix |
| `render.js` | Frames to JPEG with Playwright |

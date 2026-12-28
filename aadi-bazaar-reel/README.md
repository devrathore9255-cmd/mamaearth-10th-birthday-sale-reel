# Aadi Bazaar Bilaspur reel

Code for a 34.8-second vertical (1080 × 1920, 30 fps) event reel cut from phone footage. The clips, the song and the finished MP4 are not stored here.

Run `./build.sh MEDIA_DIR SONG.wav FONT_DIR RVM_MODEL.onnx`.

For a 2160 × 3840 version, then run `./render4k.sh MEDIA_DIR FONT_DIR RVM_MODEL.onnx`. It renders again at twice the size instead of enlarging the first MP4.

| File | What it does |
| --- | --- |
| `edl.py` | Edit list: which part of which clip, zooms, transitions |
| `prep.py` | Decodes and colour-matches clips, cuts out the presenter for transitions |
| `render.py` | Banner, labels, optional captions (`CAPTIONS`), starbursts, transitions |
| `audio.py` | Voice clean-up, song with ducking, sound effects |
| `pot.py` | Bamboo pot sticker |
| `sheet.py` | Contact sheet of rendered frames, for checking |

Needs ffmpeg and Python with numpy, scipy, soundfile, opencv-python-headless, pillow and onnxruntime.

- Model: `rvm_resnet50_fp32.onnx` from the [RobustVideoMatting v1.0.0 release](https://github.com/PeterL1n/RobustVideoMatting/releases/tag/v1.0.0).
- Fonts (Google Fonts, saved as): `wide.ttf` Archivo 900 width 125, `wideit.ttf` the same in italic, `brush.ttf` Knewave, `cap.ttf` Plus Jakarta Sans 800 italic, `info.ttf` Outfit 700, `pop.ttf` Poppins 900 italic.

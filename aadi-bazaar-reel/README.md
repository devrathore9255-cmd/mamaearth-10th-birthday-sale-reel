# Aadi Bazaar Bilaspur reel

Code for a 49-second vertical (1080 × 1920, 30 fps) event reel cut from phone footage. The clips, the song and the finished MP4 are not stored here.

Run `./build.sh MEDIA_DIR SONG.wav FONT_DIR`. It renders a 2160 × 3840 master and scales that down for the 1080 × 1920 file.

The footage keeps its original colours: no grading, sharpening or AI processing. iPhone HDR clips only get the colour-space conversion ordinary video needs (`hlg_lut.py`).

| File | What it does |
| --- | --- |
| `edl.py` | Edit list: which part of which clip, zooms, transitions |
| `prep.py` | Decodes the used parts of each clip at 4K |
| `hlg_lut.py` | HDR to ordinary video conversion table |
| `render.py` | Banner, labels, optional captions (`CAPTIONS`), starbursts, transitions |
| `encode.sh` | Renders in chunks, joins them, adds sound, makes both files |
| `audio.py` | Voice clean-up, song with ducking, sound effects |
| `pot.py` | Bamboo pot sticker |
| `vnkit.py`, `capcut.py`, `kit_guide.py` | Editable kit: numbered clips, text PNGs, audio stems, CapCut project (needs pycapcut 0.0.4), guide |
| `sheet.py` | Contact sheet of rendered frames, for checking |

Needs ffmpeg and Python with numpy, scipy, soundfile, opencv-python-headless and pillow.

- Fonts (Google Fonts, saved as): `wide.ttf` Archivo 900 width 125, `wideit.ttf` the same in italic, `brush.ttf` Knewave, `cap.ttf` Plus Jakarta Sans 800 italic, `info.ttf` Outfit 700, `pop.ttf` Poppins 900 italic.

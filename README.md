# mamaearth-10th-birthday-sale-reel

A 45-second vertical (1080 × 1920, 30 fps) 3D cartoon Instagram Reel for the Mamaearth 10th Birthday Sale, built entirely in code: three.js for the 3D animation, a Hindi neural voice, and synthesised music and sound effects.

`Export/` holds the finished files. The storyboard is there now; the MP4 is added when its render finishes.

## Build

```bash
./setup.sh    # once: packages, fonts, voice model
./build.sh    # audio, 1,350 frames, final MP4
```

You need Python 3, Node, ffmpeg, and Playwright with Chromium (`require('playwright')` must work). Rendering runs on the CPU.

## Where things are

| File | What it does |
| --- | --- |
| `voice.py` | Hindi lines and voices |
| `audio.py`, `events.json` | Voice timing, lip-sync data, music, sound effects, mix |
| `web/labels.js` | Product labels and the 10th Birthday logo, redrawn from the reference banner |
| `web/chars.js` | Shampoo, face wash, mascot and girl, plus the two real products |
| `web/scenes.js` | The five scenes: sets, acting, camera |
| `web/hud.js` | On-screen text, transitions, outro |
| `web/main.js` | Renderer: soft shadows, motion blur, depth of field, bloom |
| `web/render.js`, `web/shots.js` | Render a frame range, or single test frames |
| `web/story.html`, `web/sb.js` | Storyboard sheet (reads test frames from `web/st/`, made with `shots.js`) |
| `asr.py` | Optional speech check of the voiceover (needs a sherpa-onnx Whisper model in `dl/w`) |

## Notes

- The labels are redrawn because the bottles in the reference banner are only about 100 px wide. Replace them with the brand's original artwork before publishing if you have it.
- The small "96%" badge on the shampoo bottle is left out: its fine print is unreadable in the banner.
- Fonts are downloaded from Google Fonts by `fonts.py`, not stored here.

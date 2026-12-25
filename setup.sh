#!/usr/bin/env bash
# One-time setup: Python and Node packages, fonts, Hindi voice model (about 350 MB).
# Needs python3, node, ffmpeg, curl, and Playwright with Chromium.
set -euo pipefail; cd "$(dirname "$0")"
python3 -m venv venv; . venv/bin/activate; pip install -q -r requirements.txt
python fonts.py
(cd web && npm ci)
mkdir -p dl work; M=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s dl/$f ] || curl -fL -o dl/$f $M/$f; done

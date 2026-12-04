#!/bin/bash
# The whole voice routine in one go: build, list what needs recording, record it, tell the app, build again.
set -e
cd "$(dirname "$0")/.."
python3 tools/build.py
node tools/audio_collect.js
python3 tools/audio_record.py
python3 tools/audio_manifest.py
python3 tools/build.py

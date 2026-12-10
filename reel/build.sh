#!/bin/bash
# Builds the film. Needs the production build of the web app served on
# :3000 (cd apps/web && npm run build && npx next start -p 3000), ffmpeg,
# Python 3 with numpy, scipy, opencv, Pillow and fonttools (with brotli),
# and Node 22.
#   bash reel/build.sh [stage] [out-dir]
# Stages: fonts, cards, capture, sound, compose, mux, all (default).
# capture is the long one (the 3D scenes render in software WebGL in a
# cloud container: over an hour); the others take minutes, so cards,
# lines, camera and music can change without capturing again.
set -euo pipefail
cd "$(dirname "$0")/.."
STAGE=${1:-all}
OUT=${2:-/tmp/tw-reel}
# PYTHON names the interpreter where it is not python3 (on Windows: PYTHON=python).
PY=${PYTHON:-python3}
mkdir -p "$OUT/fonts"

if [[ $STAGE == fonts || $STAGE == all ]]; then
  # The site's own fonts (Handjet and Instrument Sans, both OFL), from the web build.
  "$PY" - "$OUT/fonts" <<'PY'
import glob, sys
from fontTools.ttLib import TTFont
for f in glob.glob('apps/web/.next/static/media/*.woff2'):
    t = TTFont(f)
    name = t['name'].getDebugName(1).replace(' ', '')
    if 0x41 in t.getBestCmap() and name in ('Handjet', 'InstrumentSans') and '.p.' in f:
        t.flavor = None
        t.save(f"{sys.argv[1]}/{name}.ttf")
PY
fi

if [[ $STAGE == cards || $STAGE == all ]]; then
  node reel/cards.mjs "$OUT" "$OUT/fonts"
fi

if [[ $STAGE == capture || $STAGE == all ]]; then
  # REEL_SITE names the served site where it is not on :3000 (a static export works too).
  node reel/capture.mjs "$OUT/capture" ${REEL_SITE:+"$REEL_SITE"}
fi

if [[ $STAGE == sound || $STAGE == all ]]; then
  # The music is a ready-made piece, not a generated score: "Bossa Antigua" by Kevin MacLeod
  # (incompetech.com), Creative Commons Attribution 4.0; the credit is reel/MUSIC.txt. Download
  # https://incompetech.com/music/royalty-free/mp3-royaltyfree/Bossa%20Antigua.mp3 and pass the file as REEL_MUSIC.
  : "${REEL_MUSIC:?set REEL_MUSIC to the Bossa Antigua MP3 (reel/README.md says where to get it)}"
  seconds=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/picture.mp4" 2>/dev/null || echo 76.25)
  # The shelf takes 5 dB off the shaker and the rim clicks: the owner asked for music that does not ring.
  bash reel/track.sh "$REEL_MUSIC" "$OUT/music.wav" "$seconds" 0 3.5 -16 "highshelf=f=3500:g=-5"
fi

if [[ $STAGE == compose || $STAGE == all ]]; then
  "$PY" reel/compose.py "$OUT/capture" "$OUT" "$OUT/fonts" "$OUT/picture.mp4"
fi

# words: the subtitles and the text version again, from a finished capture.
if [[ $STAGE == words ]]; then
  WORDS_ONLY=1 "$PY" reel/compose.py "$OUT/capture" "$OUT" "$OUT/fonts" "$OUT/picture.mp4"
  for f in en.srt ru.srt en.vtt; do cp "$OUT/picture.$f" "$OUT/trade-window-film.$f"; done
fi

if [[ $STAGE == mux || $STAGE == all ]]; then
  ffmpeg -y -loglevel error -i "$OUT/picture.mp4" -i "$OUT/music.wav" -map 0:v -map 1:a \
    -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest \
    -metadata title="Trade Window: a 76-second walkthrough" -metadata comment="$(cat reel/MUSIC.txt)" "$OUT/trade-window-film.mp4"
  cp "$OUT/picture.en.srt" "$OUT/trade-window-film.en.srt"
  cp "$OUT/picture.ru.srt" "$OUT/trade-window-film.ru.srt"
  cp "$OUT/picture.en.vtt" "$OUT/trade-window-film.en.vtt"
  ffmpeg -y -loglevel error -ss "${POSTER_AT:-12.2}" -i "$OUT/trade-window-film.mp4" -frames:v 1 "$OUT/trade-window-film-poster.png"
  echo "$OUT/trade-window-film.mp4"
fi

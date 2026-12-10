#!/usr/bin/env bash
# Render the video to ../Exports (or $OUT).
#   bash render.sh                                   30 fps
#   FPS=60 BLUR=true CONCURRENCY=4 bash render.sh     60 fps + motion blur, 4 frames in parallel
#   FPS=60 BLUR=true CONCURRENCY=4 nohup bash render.sh > render.log 2>&1 &   (keeps running after SSH closes)
set -euo pipefail
cd "$(dirname "$0")"
FPS="${FPS:-30}"; BLUR="${BLUR:-false}"; SAMPLES="${SAMPLES:-8}"; CONCURRENCY="${CONCURRENCY:-50%}"
NAME="${NAME:-video}"
OUT="${OUT:-$( [ -d ../Exports ] && echo ../Exports || echo out )/${NAME}_${FPS}fps.mp4}"
[ -d node_modules ] || npm ci --no-audit --no-fund || npm install --no-audit --no-fund
npx remotion browser ensure
npx remotion render src/index.ts Main "$OUT" \
  --props="{\"fps\":${FPS},\"blur\":${BLUR},\"samples\":${SAMPLES}}" \
  --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=320k \
  --image-format=jpeg --jpeg-quality=95 --concurrency="$CONCURRENCY" --timeout=300000
echo "Done → $OUT"

#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PROJECT="${PROJECT:-rice_farming}"
RENDER_SCALE="${RENDER_SCALE:-0.6667}"
# The requested rounded 0.6667 yields fractional pixels (720.036), which
# Remotion rejects. Use exact two-thirds for 1280x720 output.
if [[ "$RENDER_SCALE" == "0.6667" ]]; then RENDER_SCALE="0.6666666666666666"; fi
RENDER_GL="${RENDER_GL:-swangle}"
CONCURRENCY="${CONCURRENCY:-2}"
OUT_FILE="${OUT_FILE:-out/${PROJECT}.mp4}"
[[ "$PROJECT" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo 'Invalid project name' >&2; exit 1; }
[[ "${RENDER_FRAMES:-}" =~ ^[0-9]+-[0-9]+$ ]] || { echo 'RENDER_FRAMES must be an inclusive start-end range' >&2; exit 1; }
props="projects/$PROJECT/final.json"
[[ -f "$props" ]] || { echo "Missing $props: convert the story outline to the engine's Final props before rendering." >&2; exit 1; }
mkdir -p template/public/audio "$(dirname "$OUT_FILE")"
if [[ ! -f template/public/audio/narration.wav ]]; then
  if [[ -f "template/public/audio/${PROJECT}.wav" ]]; then
    cp "template/public/audio/${PROJECT}.wav" template/public/audio/narration.wav
  elif [[ -f "projects/${PROJECT}/audio/narration.wav" ]]; then
    cp "projects/${PROJECT}/audio/narration.wav" template/public/audio/narration.wav
  elif [[ -f "projects/${PROJECT}/audio/${PROJECT}_full_dialogue.mp3" ]]; then
    ffmpeg -v error -y -i "projects/${PROJECT}/audio/${PROJECT}_full_dialogue.mp3" template/public/audio/narration.wav
  else
    echo "Missing narration audio for $PROJECT" >&2; exit 1
  fi
fi
# Remotion resolves the entry point and output from the template working directory.
cd template
npx remotion render src/index.ts Final "../$OUT_FILE" \
  --props="../$props" --codec=h264 --gl="$RENDER_GL" \
  --scale="$RENDER_SCALE" --concurrency="$CONCURRENCY" --frames="$RENDER_FRAMES"

#!/bin/bash
# uso: render.sh <Composicao> <projeto>  — renderiza sem áudio em <projeto>/video_<Comp>.mp4
cd "$(dirname "$0")/../remotion"; CH=$(bash ../scripts/chrome.sh)
npx remotion render $1 "../$2/video_$1.mp4" ${CH:+--browser-executable=$CH} --concurrency=4 --muted --crf=17 --log=error && echo "render ok"

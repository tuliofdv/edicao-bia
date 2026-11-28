#!/bin/bash
cd "$(dirname "$0")/.."
ok(){ echo "OK  $1"; }; no(){ echo "FALTA $1"; F=1; }
command -v ffmpeg >/dev/null && ok ffmpeg || no ffmpeg
python3 -c "import faster_whisper, onnxruntime, cv2, scipy, soundfile" 2>/dev/null && ok python || no "python (faster-whisper/onnxruntime/opencv)"
[ -s models/rvm.onnx ] && ok "modelo de recorte" || no "modelo de recorte (models/rvm.onnx)"
[ -d remotion/node_modules/remotion ] && ok remotion || no "remotion (npm install)"
CH=$(bash scripts/chrome.sh); [ -n "$CH" ] && ok "chromium $CH" || echo "AVISO chromium não encontrado: o Remotion vai baixar o dele"
[ -z "$F" ] && echo "TUDO PRONTO" || echo "Rode: bash scripts/setup.sh"

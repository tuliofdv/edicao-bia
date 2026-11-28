#!/bin/bash
# Instala tudo o que o editor precisa (idempotente). Rode a partir da raiz do repositório.
set -e
cd "$(dirname "$0")/.."
command -v ffmpeg >/dev/null || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) || (apt-get update -qq && apt-get install -y -qq ffmpeg)
pip install -q faster-whisper onnxruntime opencv-python-headless scipy soundfile numpy 2>&1 | grep -v WARNING || true
mkdir -p models
[ -s models/rvm.onnx ] || curl -sSL -o models/rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
# baixa o modelo de transcrição uma vez (Hugging Face)
HF_HUB_DISABLE_XET=1 python3 -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')" >/dev/null 2>&1 || echo "AVISO: modelo whisper não baixou (libere huggingface.co e us.aws.cdn.hf.co na rede do ambiente)"
cd remotion && npm install --silent --no-audit --no-fund && cd ..
mkdir -p remotion/public
cp remotion/node_modules/@fontsource/chivo/files/chivo-latin-{400,700,900}-normal.woff2 remotion/public/ 2>/dev/null || true
cp remotion/node_modules/@fontsource/chivo-mono/files/chivo-mono-latin-{400,700}-normal.woff2 remotion/public/ 2>/dev/null || true
[ -f remotion/src/brand.ts ] || python3 scripts/brand.py
echo "SETUP OK"

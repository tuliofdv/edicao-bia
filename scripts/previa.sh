#!/bin/bash
# uso: previa.sh <Composicao> [quadros...]  — renderiza quadros soltos e monta mosaico em remotion/out/previa_<Comp>.jpg
cd "$(dirname "$0")/../remotion"; C=$1; shift; CH=$(bash ../scripts/chrome.sh); mkdir -p out/prev; rm -f out/prev/*
FR=${@:-"0 9 30 60 90 150 240 330 450 600 750 900 1050 1200 1350 1500"}
for f in $FR; do npx remotion still $C out/prev/$(printf %05d $f).png --frame=$f ${CH:+--browser-executable=$CH} --log=error >/dev/null 2>&1; done
ffmpeg -v error -y -pattern_type glob -i 'out/prev/*.png' -vf "scale=240:426,tile=8x2" -frames:v 1 out/previa_$C.jpg && echo "mosaico: remotion/out/previa_$C.jpg"

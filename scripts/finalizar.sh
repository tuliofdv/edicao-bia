#!/bin/bash
# uso: finalizar.sh <projeto> <Composicao> <nome_saida>
# junta vídeo + áudio, confere, faz mosaico e versão compacta (HEVC <= 9,5 MB para o Drive)
set -e
P=$1; C=$2; N=$3; O="$P/saida"; mkdir -p "$O"
ffmpeg -v error -y -i "$P/video_$C.mp4" -i "$P/audio_final.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$O/$N.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact "$O/$N.mp4"
ffmpeg -hide_banner -i "$O/$N.mp4" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/$N.mp4")
mkdir -p "$O/q"; rm -f "$O/q/"*
for t in 0 1 2 3 $(python3 -c "d=$D;print(' '.join(str(round(x,1)) for x in [d*k/12 for k in range(2,12)]))"); do
  ffmpeg -v error -y -ss $t -i "$O/$N.mp4" -frames:v 1 -vf "scale=360:640,drawtext=text='${t}s':x=10:y=10:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6,drawbox=y=83:w=360:h=2:color=red@0.8:t=fill,drawbox=y=523:w=360:h=2:color=red@0.8:t=fill" "$O/q/$(printf %06.1f $t).png"
done
ffmpeg -v error -y -pattern_type glob -i "$O/q/*.png" -vf "tile=7x2" -frames:v 1 "$O/${N}_mosaico.jpg"
# prévia leve para o Drive (o conector aceita ~3 MB por envio). O vídeo final em qualidade máxima vai pelo chat do app.
KB=$(python3 -c "print(max(250, int(2.7*8*1024/$D - 64)))")
ffmpeg -v error -y -i "$O/$N.mp4" -vf scale=540:960 -c:v libx265 -tag:v hvc1 -b:v ${KB}k -maxrate ${KB}k -bufsize $((KB*2))k -preset medium -x265-params log-level=error -c:a aac -b:a 48k -ac 1 -movflags +faststart "$O/${N}_previa_drive.mp4"
ffmpeg -v error -y -i "$O/${N}_mosaico.jpg" -q:v 5 "$O/${N}_mosaico_drive.jpg"
ls -la "$O"

#!/bin/bash
# uso: baixar_drive.sh <fileId> <destino>
# Requer a pasta Video Bruto compartilhada como "qualquer pessoa com o link" (o conector só baixa até 10 MB).
set -e
mkdir -p "$(dirname "$2")"
curl -sSL -o "$2" "https://drive.usercontent.google.com/download?id=$1&export=download&confirm=t"
if file "$2" | grep -qi html; then echo "ERRO: veio HTML. A pasta Video Bruto precisa estar com 'Qualquer pessoa com o link' (Leitor)."; rm -f "$2"; exit 2; fi
chmod 444 "$2"; ls -la "$2"

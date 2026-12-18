#!/usr/bin/env bash
# Uso: previa.sh <entrada.mp4> <saida.mp4>
# Prévia 720x1280 abaixo do limite de upload do Drive (config.json > drive.limite_upload_mb).
set -euo pipefail
cd "$(dirname "$0")/../.."
IN="$1"; OUT="$2"
LIM=$(node -e 'console.log(require("./pipeline/config.json").drive.limite_upload_mb)')
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
# orçamento total em kbit/s, 96k para o áudio
VK=$(node -e "const t=$LIM*8*1024/$DUR; console.log(Math.max(250, Math.floor(t*0.92-96)))")
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -y -i "$IN" -vf "scale=720:1280" -c:v libx264 -preset veryfast -b:v "${VK}k" -maxrate "${VK}k" -bufsize "$((VK*2))k" \
  -c:a aac -b:a 96k -movflags +faststart "$OUT"
MB=$(node -e "console.log((require('fs').statSync('$OUT').size/1048576).toFixed(2))")
echo "previa: $OUT ${MB} MB (limite $LIM MB)"
node -e "process.exit(require('fs').statSync('$OUT').size/1048576 <= $LIM ? 0 : 1)" || { echo "ACIMA DO LIMITE"; exit 1; }
sha256sum "$OUT"

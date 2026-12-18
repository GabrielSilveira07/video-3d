#!/usr/bin/env bash
# Uso: unir.sh <saida.mp4> <bloco1.mp4> <bloco2.mp4> ...
# Reencoda cada bloco no formato padrão e concatena (corte seco; a continuidade vem dos blocos).
set -euo pipefail
SAIDA="$1"; shift
TMP=$(mktemp -d); LISTA="$TMP/lista.txt"
i=0
for f in "$@"; do
  i=$((i+1)); n="$TMP/p$i.mp4"
  if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
    ffmpeg -v error -y -i "$f" -vf "scale=1080:1920,fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 18 -c:a aac -ar 48000 -ac 2 "$n"
  else
    ffmpeg -v error -y -i "$f" -f lavfi -i anullsrc=r=48000:cl=stereo -shortest -vf "scale=1080:1920,fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 18 -c:a aac "$n"
  fi
  echo "file '$n'" >> "$LISTA"
done
mkdir -p "$(dirname "$SAIDA")"
ffmpeg -v error -y -f concat -safe 0 -i "$LISTA" -c copy -movflags +faststart "$SAIDA"
rm -rf "$TMP"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$SAIDA"

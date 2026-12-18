#!/usr/bin/env bash
# Uso: emendas.sh <video_unificado.mp4> <duracao_bloco1_s> <duracao_bloco2_s> ...
# Gera um quadro 2 frames antes e 2 depois de cada corte, em out/emendas/, para conferência visual.
set -euo pipefail
V="$1"; shift
OUT="out/emendas"; rm -rf "$OUT"; mkdir -p "$OUT"
t=0; i=0
for d in "$@"; do
  t=$(echo "$t + $d" | bc -l); i=$((i+1))
  antes=$(echo "$t - 0.07" | bc -l); depois=$(echo "$t + 0.07" | bc -l)
  ffmpeg -v error -y -ss "$antes" -i "$V" -frames:v 1 -vf scale=540:-1 "$OUT/corte${i}_antes.jpg" || true
  ffmpeg -v error -y -ss "$depois" -i "$V" -frames:v 1 -vf scale=540:-1 "$OUT/corte${i}_depois.jpg" || true
done
ls "$OUT"

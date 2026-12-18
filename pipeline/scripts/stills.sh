#!/usr/bin/env bash
# Uso: stills.sh <composicao> <pasta_saida> [escala]
# Renderiza 6 quadros-chave (início, 20%, 40%, 60%, 80%, fim) em modo rascunho.
set -euo pipefail
cd "$(dirname "$0")/../.."
COMP="$1"; OUT="$2"; ESCALA="${3:-0.5}"
read -r W H FPS N < <(bash pipeline/scripts/meta.sh "$COMP")
mkdir -p "$OUT"
for p in 0 20 40 60 80 100; do
  f=$(( (N - 1) * p / 100 ))
  npx remotion still src/index.ts "$COMP" "$OUT/f$(printf %04d "$f").png" --frame="$f" --scale="$ESCALA" \
    --props='{"rascunho":true}' --log=error
done
ls "$OUT"

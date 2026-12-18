#!/usr/bin/env bash
# Uso: render_bloco.sh <composicao> <saida.mp4> <rascunho|final>
set -euo pipefail
cd "$(dirname "$0")/../.."
COMP="$1"; SAIDA="$2"; MODO="$3"
mkdir -p "$(dirname "$SAIDA")"
if [ "$MODO" = "rascunho" ]; then
  npx remotion render src/index.ts "$COMP" "$SAIDA" --scale=0.5 --props='{"rascunho":true}' --concurrency=2 --log=error
else
  npx remotion render src/index.ts "$COMP" "$SAIDA" --props='{"rascunho":false}' --concurrency=2 --log=error
fi
ls -la "$SAIDA"

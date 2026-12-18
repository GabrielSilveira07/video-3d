#!/usr/bin/env bash
# Uso: meta.sh <composicao>  ->  "largura altura fps quadros"
set -euo pipefail
cd "$(dirname "$0")/../.."
npx remotion compositions src/index.ts 2>/dev/null | awk -v id="$1" '$1==id { split($3,r,"x"); print r[1], r[2], $2, $4; f=1 } END { if(!f) exit 1 }'

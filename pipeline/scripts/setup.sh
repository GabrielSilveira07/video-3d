#!/usr/bin/env bash
# Prepara o ambiente: dependências e verificação das ferramentas.
set -euo pipefail
cd "$(dirname "$0")/../.."
# node_modules pode vir como link quebrado de outra máquina
if [ -L node_modules ] && [ ! -e node_modules ]; then rm -f node_modules; fi
if [ ! -d node_modules/remotion ]; then npm ci --no-audit --no-fund --loglevel=error; fi
for t in node ffmpeg ffprobe google-chrome; do command -v "$t" >/dev/null || { echo "FALTA: $t"; exit 1; }; done
git config user.name >/dev/null || git config user.name "Pipeline Video 3D"
git config user.email >/dev/null || git config user.email "pipeline@video-3d.local"
echo "setup ok"

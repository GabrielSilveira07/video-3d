#!/usr/bin/env bash
# Uso: checks.sh <arquivo_cena.tsx> <composicao> <rascunho|final> [video.mp4]
# Todos os checks automáticos de um bloco. Imprime o relatório e sai com 1 se algo falhar.
# Modo final: valores pendentes e áudio desligado viram FALHA, e o vídeo é obrigatório.
set -uo pipefail
cd "$(dirname "$0")/../.."
ARQ="$1"; COMP="$2"; MODO="$3"; VIDEO="${4:-}"
FALHOU=0
linha() { printf '%-6s %s\n' "$1" "$2"; [ "$1" = "FALHA" ] && FALHOU=1; return 0; }

if npm run -s typecheck >/tmp/tc.log 2>&1; then linha OK typecheck; else linha FALHA "typecheck: $(head -3 /tmp/tc.log | tr '\n' ' ')"; fi

SAIDA=$(node pipeline/scripts/check_cena.mjs "$ARQ" "$COMP"); RC=$?
echo "$SAIDA"; [ $RC -ne 0 ] && FALHOU=1
if [ "$MODO" = "final" ]; then
  echo "$SAIDA" | grep -q "valores-pendentes: " && echo "$SAIDA" | grep -q "^AVISO  valores-pendentes" && linha FALHA "final com valores pendentes"
  echo "$SAIDA" | grep -q "COM_AUDIO = false" && linha FALHA "final com áudio desligado"
fi

CFG_W=$(node -e 'console.log(require("./pipeline/config.json").video.largura)')
CFG_H=$(node -e 'console.log(require("./pipeline/config.json").video.altura)')
CFG_F=$(node -e 'console.log(require("./pipeline/config.json").video.fps)')
if META=$(bash pipeline/scripts/meta.sh "$COMP"); then
  read -r W H F N <<<"$META"
  if [ "$W" = "$CFG_W" ] && [ "$H" = "$CFG_H" ] && [ "$F" = "$CFG_F" ]; then linha OK "composicao: ${W}x${H} ${F}fps ${N} quadros"
  else linha FALHA "composicao: ${W}x${H} ${F}fps (esperado ${CFG_W}x${CFG_H} ${CFG_F}fps)"; fi
else linha FALHA "composicao: $COMP não encontrada"; N=0; fi

if [ -n "$VIDEO" ]; then
  if [ ! -f "$VIDEO" ]; then linha FALHA "video: $VIDEO não existe"
  else
    IFS=, read -r VW VH VR <<<"$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$VIDEO")"
    VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO")
    VFPS=$(node -e "const [a,b]='$VR'.split('/');console.log(Math.round(a/b))")
    ESP=$(node -e "console.log(($N/$CFG_F).toFixed(2))")
    DIF=$(node -e "console.log(Math.abs($VD-$ESP) <= 0.1 ? 'ok' : 'x')")
    if [ "$MODO" = "final" ] && { [ "$VW" != "$CFG_W" ] || [ "$VH" != "$CFG_H" ]; }; then linha FALHA "video: ${VW}x${VH} (esperado ${CFG_W}x${CFG_H})"; else linha OK "video: ${VW}x${VH}"; fi
    if [ "$VFPS" = "$CFG_F" ]; then linha OK "video-fps: $VFPS"; else linha FALHA "video-fps: $VFPS"; fi
    if [ "$DIF" = "ok" ]; then linha OK "video-duracao: ${VD}s"; else linha FALHA "video-duracao: ${VD}s (esperado ${ESP}s)"; fi
  fi
elif [ "$MODO" = "final" ]; then linha FALHA "video: obrigatório no modo final"; fi

[ $FALHOU -eq 0 ] && echo "RESULTADO: APROVADO" || echo "RESULTADO: REPROVADO"
exit $FALHOU

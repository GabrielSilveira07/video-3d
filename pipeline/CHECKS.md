# Checks automáticos

`bash pipeline/scripts/checks.sh <arquivo_cena.tsx> <composicao> <rascunho|final> [video.mp4]`

Um bloco só entra na `main` com `RESULTADO: APROVADO` **e** o parecer do revisor (`REVISOR.md`).

| Check | O que confere | Rascunho | Final |
|---|---|---|---|
| typecheck | `npm run typecheck` sem erros | bloqueia | bloqueia |
| continuidade-expressao | primeira e última `expressao:` = `config.continuidade.expressao` | bloqueia | bloqueia |
| continuidade-pose | primeira e última `pose:` = `config.continuidade.pose` | bloqueia | bloqueia |
| determinismo | sem `Math.random`, `Date`, `useFrame` | bloqueia | bloqueia |
| cores-paleta | nenhuma cor hexadecimal fixa na cena | bloqueia | bloqueia |
| cena3d | a cena usa `<Cena3D>` | bloqueia | bloqueia |
| assets-locais | nenhuma URL externa | bloqueia | bloqueia |
| registro-root | composição registrada em `src/Root.tsx` | bloqueia | bloqueia |
| composicao | 1080×1920, 30 fps (`config.video`) | bloqueia | bloqueia |
| valores-pendentes | valores `null` (aparecem "—") | aviso | bloqueia |
| audio | `COM_AUDIO = false` | aviso | bloqueia |
| video | resolução, fps e duração do MP4 batem com a composição (±0,1 s) | se houver vídeo | obrigatório |

Checks visuais (feitos pelo revisor e pelo Diretor nas emendas): linguagem visual do briefing, luz e profundidade de campo, UI no terço superior, quadros antes/depois de cada corte (`emendas.sh`).

Para mudar o padrão de continuidade ou o formato, edite `pipeline/config.json`.

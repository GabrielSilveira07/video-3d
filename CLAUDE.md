# Copel Animações 3D

Vídeos institucionais da Copel recriados em 3D estilizado. Referência atual: `inputs/referencia_beyond_copel_reels.mp4` (decupagem em `docs/decupagem_beyond_copel.md`).

> **Pipeline automático:** produção disparada pelo Notion, ver [`pipeline/README.md`](pipeline/README.md).

> **Padrão aprovado:** personagem, rosto animado, voz e visual estão fixados em [`docs/padrao_aprovado.md`](docs/padrao_aprovado.md) (branch `padrao-v1`, congelada). Todo vídeo novo parte dele; mudanças só com aprovação do usuário.

## Stack e papéis

| Ferramenta | Papel |
|---|---|
| Claude Code (coordenador) | Gerencia o projeto, divide o trabalho entre os agentes, escreve código, valida renders |
| Three.js (R3F + drei + postprocessing) | Gráficos 3D: ambientes, personagens, objetos, luz, lente |
| Remotion | Linha do tempo: cenas, sincronização de áudio, overlays, render final |
| ElevenLabs (MCP) | Áudio: narração do Lúcio (voz oficial) e SFX |
| Blender (`bpy`, headless) | Modelagem procedural → GLB em `public/models` |

## Agentes (`.claude/agents/`)

| Agente | Domínio | Arquivos |
|---|---|---|
| `forma` | Modelos 3D (Blender → GLB) | `scripts/build_*.py`, `public/models`, `blender/` |
| `cenario-luz` | Ambientes, luz, céu, névoa, materiais | `src/cenario`, `LUZ/PALETA/NEVOA` em `src/estilo/tema.ts` |
| `numeros` | Contadores, formatação pt-BR, UI de texto/progresso | `src/numeros` |
| `rostos` | Expressões (decal) e lip flap | `src/rostos`, `scripts/slice_expressions.py`, `public/expressions` |
| `movimentos` | Poses e animação dos personagens (pack + caminhada, ver `docs/poses.md`) | `src/movimentos` |
| `camera` | Planos, keyframes, lente e profundidade de campo | `src/camera`, `LENTE/DOF` em `src/estilo/tema.ts` |

Fluxo por cena: decupagem → coordenador define a cena em `src/cenas/` → `forma` entrega assets → `cenario-luz` monta o ambiente → `movimentos` + `rostos` atuam o personagem → `camera` enquadra → `numeros` sobrepõe UI → coordenador sincroniza áudio e valida render.

## Regras visuais (inegociáveis)

- **Luz suave**: hemisférica forte + chave com sombra PCF suave (`shadow-radius`), sombra a ~55%. Nada de preto chapado.
- **Cores estilizadas**: só tokens de `PALETA` em `src/estilo/tema.ts`. Nenhuma cor hardcoded em cena.
- **Profundidade de campo + névoa** em toda cena 3D: lente longa, foco no assunto, fundo desfocado. Faz ambientes pequenos parecerem maiores e reais.
- Toda cena 3D usa `<Cena3D>` (`src/cenas/Cena3D.tsx`): garante Ambiente + CameraRig + Lente por construção.
- **Formato padrão: Reels vertical 1080×1920, 30 fps.** Planos via `usePlanos()`, que adapta o fov e libera o terço superior para título/UI.

## Regras técnicas

- Animação **determinística**: tudo é função de `useCurrentFrame()`. Proibido `Math.random`, `Date`, `useFrame` com delta. Aleatoriedade só via `src/cenario/aleatorio.ts`.
- Mudanças em objetos Three (pose, expressão, câmera) em `useLayoutEffect`: o `ThreeCanvas` renderiza depois dos layout effects.
- Eixos: Y para cima, +Z para a câmera; no personagem +X é o lado **esquerdo** dele.
- Assets carregados só de `public/` via `staticFile`. O Chrome do render não alcança a internet (proxy): fontes e arquivos precisam ser locais.
- Valores e textos de cena ficam no arquivo da cena; tokens ficam em `tema.ts`.

## Áudio (ElevenLabs)

- Gerações gastam créditos do usuário: **pedir aprovação antes**, nunca repetir chamada para "tentar de novo", `generations_count` padrão.
- Arquivos em `public/audio/`; registrar em `src/audio/trilhas.ts`. Para voz, salvar os timestamps de palavras (`*.palavras.json`): o lip flap usa esses tempos.
- Voz oficial do Lúcio: "Zel - Hero" (`O4zHchxaTYyyLhoM3tNt`), modelo `eleven_v4`, tom `[cheerful]` (`VOZ_LUCIO`, `MODELO_VOZ`, `TOM_LUCIO`). Não trocar sem aprovação.

## Comandos

```bash
npm run studio                       # preview interativo
npm run typecheck                    # tsc
npx remotion still src/index.ts DemoLucio out/x.png --frame=60
npx remotion render src/index.ts DemoLucio out/demo.mp4 --concurrency=3
npm run models                       # regera GLBs (Blender)
npm run expressions                  # refatia o kit de expressões
```

Render: ~1 s/frame a 1080p com DOF (WebGL por software, `swangle`). Validar com stills antes de renderizar o vídeo inteiro.

## Validação antes de entregar

1. `npm run typecheck` sem erros.
2. Stills dos momentos-chave (entrada, ação principal, número, saída) conferidos visualmente.
3. Render completo só depois dos stills aprovados.

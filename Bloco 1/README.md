# Bloco 1: Análise técnica

Parte 1 ("Como é hoje"). Composição `Parte1-Bloco01`, 1080×1920, 30 fps, **9 s (270 quadros)**.

## Arquivos
| Arquivo | O que é |
|---|---|
| `parte1_bloco01.mp4` | Render final (sem áudio, valores em "—") |
| `rascunho_bloco01.mp4` | Rascunho 540×960 sem pós-processamento |
| `stills/` | Quadros-chave (f10, f90, f200, f255, f269) e o mosaico de aprovação |
| `narracao_take1_nao_usado.mp3` | Take 1 da fala (guardado; entra quando os valores forem definidos) |

## Fala (roteiro)
"Todo protocolo começa aqui, na Análise técnica. Se tiver todas as informações, o Elaborador resolve sozinho!": 7,3 s.

## Atuação
- Poses: `neutro` → `apresentando` ("aqui") → `explicando` ("informações") → `comemorando` ("sozinho!") → `neutro`.
- Câmera: plano `inteiro` o bloco inteiro, com leve variação lateral.
- **Começa e termina** em pose `neutro`, expressão `sorriso`, plano `inteiro` (continuidade com o Bloco 2).

## Código
- Cena: `src/cenas/parte1/Bloco01.tsx` (valores no topo: `TEMPO_ATIVIDADE_H`, `VALOR_HORA_ANALISTA`, `GANHO`; áudio em `COM_AUDIO`).
- UI nova e reutilizável (blocos 2–4): `src/numeros/UIParte1.tsx`: `TrilhaEtapas`, `Titulo`, `CartaoCusto`, `SeloGanho`.
- Áudio registrado: `FALAS.parte1Bloco01` em `src/audio/trilhas.ts`, timestamps em `src/audio/parte1_bloco01.palavras.json`.

## Pendências
- Tempo na atividade, valor/hora do Analista e GANHO (hoje "—").
- Ligar o áudio (`COM_AUDIO = true`) e refazer o render final quando os valores forem definidos.
- Prédio com salas repetidas (caminho alternando esquerda/direita) para os blocos 2–4: a cargo do coordenador.

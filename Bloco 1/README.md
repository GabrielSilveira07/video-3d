# Bloco 1: Análise técnica

Parte 1 ("Como é hoje"). Composição `Parte1-Bloco01`, 1080×1920, 30 fps, **9 s (270 quadros)**.

## Arquivos
| Arquivo | O que é |
|---|---|
| `parte1_bloco01.mp4` | Render final (sem áudio, valores em "—") |
| `rascunho_bloco01.mp4` | Rascunho 540×960 sem pós-processamento |
| `stills/` | Quadros-chave. `u*.png` e `ui_unificada.png` mostram a versão com a UI unificada (a atual); `f*.png` são da 1ª versão |
| `narracao_take1_nao_usado.mp3` | Take 1 da fala (guardado; entra quando os valores forem definidos) |

## Fala (roteiro)
"Todo protocolo começa aqui, na Análise técnica. Se tiver todas as informações, o Elaborador resolve sozinho!": 7,3 s.

## Atuação
- Poses: `neutro` → `apresentando` ("aqui") → `explicando` ("informações") → `comemorando` ("sozinho!") → `neutro`.
- Câmera: plano `inteiro` o bloco inteiro, com leve variação lateral.
- **Começa e termina** em pose `neutro`, expressão `sorriso`, plano `inteiro` (continuidade com o Bloco 2).

## Código
- Cena: `src/cenas/parte1/Bloco01.tsx` (valores no topo: `TEMPO_ATIVIDADE_H`, `VALOR_HORA_ANALISTA`, `GANHO`; áudio em `COM_AUDIO`).
- UI única da Parte 1 (todos os blocos): `src/numeros/UIParte1.tsx`, unificada a partir dos blocos 1 e 3 (`TrilhaEtapas`, `Titulo`, `Balao`, `CartaoCusto`, `SeloGanho`, `Pin`, `Clarao`). Valor `null` aparece como "—".
- Áudio registrado: `FALAS.parte1Bloco01` em `src/audio/trilhas.ts`, timestamps em `src/audio/parte1_bloco01.palavras.json`.

## Pendências
- Tempo na atividade, valor/hora do Analista e GANHO (hoje "—").
- Ligar o áudio (`COM_AUDIO = true`) e refazer o render final quando os valores forem definidos.
- Prédio com salas repetidas (caminho alternando esquerda/direita) para os blocos 2–4: a cargo do coordenador.

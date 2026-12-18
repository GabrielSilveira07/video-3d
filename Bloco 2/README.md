# Bloco 2: BackOffice

Parte 1 ("Como é hoje"), 9,5–20 s do roteiro. Branch `bloco-02-backoffice`.

| Item | Valor |
|---|---|
| Composição | `Parte1-Bloco02` (final) · `Parte1-Bloco02-rascunho` (sem pós) |
| Código | `src/cenas/parte1/Bloco02.tsx` · UI em `src/numeros/UIParte1.tsx` (UI única da Parte 1) |
| Formato | 1080×1920, 30 fps, **315 frames (10,5 s)** |
| Áudio | sem fala por enquanto (gravar quando os valores estiverem fechados) |
| Início / fim | pose `neutro` + expressão `neutro`, plano `inteiro` |

## Linha do tempo

| Tempo | Ação | Tela |
|---|---|---|
| 0–1,3 s | Lúcio na sala 1, fica pensativo | Balão "Faltou informação?"; trilha na etapa 1 |
| 1,3–5,0 s | Vira e anda até a sala 2; a câmera atravessa a parede do prédio em corte | Trilha: 1 ✓, 2 atual |
| 5,0–7,9 s | Explica e aponta para o cartão | Título "**BackOffice:** contato com o cliente" + cartão de h.h |
| 7,9–9,3 s | Comemora | Selo GANHO |
| 9,3–10,5 s | Volta ao neutro e segura | — |

## Valores na tela (fonte: usuário)

| Linha | Valor |
|---|---|
| Tempo na atividade | 27,00 h (confirmar unidade) |
| Hora do Analista | R$ 84,00/h |
| Hora do BackOffice | R$ 84,00/h |
| Selo GANHO | "h.h do Analista + BackOffice · — h" (pendente) |

Para trocar: objeto `VALORES` no topo de `Bloco02.tsx`.

## Arquivos desta pasta

- `imagens/`: quadros-chave (início, balão, caminhada, título, cartão, GANHO, fim).
- `bloco02_rascunho_v1.mp4`: rascunho v1 (meia resolução, sem pós-processamento).
- `bloco02_final.mp4`: render final.

## Pendências

- Tempo do selo GANHO.
- Unidade do "27,00" (horas?).
- Fala do Lúcio + lip sync (1 take, após valores fechados) e novo render.
- Opcional: trocar a passagem pela parede (3,4–4 s) por deslize entre salas.

## Histórico

- v1: cena, UI e composições; rascunho.
- v2: começa e termina neutro (pose e expressão).
- v3: hora do BackOffice R$ 84,00/h; render final.
- v4: UI migrada para `src/numeros/UIParte1.tsx` (não renderizado).

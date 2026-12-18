# Bloco 5: Obras do PO (RA / BRT / SF6)

Parte 1 ("Como é hoje"). Branch `bloco-05-obras-po`. Roteiro proposto e aprovado; **sem números e sem fala** por enquanto.

| Item | Valor |
|---|---|
| Composição | `Parte1-Bloco05` (final, a cargo do diretor) · `Parte1-Bloco05-rascunho` |
| Código | `src/cenas/parte1/Bloco05.tsx` · equipamentos em `src/cenas/parte1/equipamentos.tsx` (novo) · UI de `src/numeros/UIParte1.tsx` |
| Formato | 1080×1920, 30 fps, **360 frames (12 s)** |
| Início / fim | pose `neutro` + expressão `neutro`. Começa na sala (plano `inteiro`), termina na rua junto ao poste (plano `inteiro`) |

## Linha do tempo

| Tempo | Ação | Tela |
|---|---|---|
| 0–2,2 s | Sala; Lúcio em dúvida | Balão "E quando precisa de obra?"; trilha 1–4 ✓, etapa 5 entra |
| 2,2 s | Clarão: sala → rua (preset `Urbano`) | — |
| 2,7–6,8 s | Câmera sobe até o topo do poste; Lúcio aponta para cima | Título "**Obras do PO:** RA, BRT e SF6"; etiquetas RA, BRT e SF6 |
| 6,8–9 s | Câmera desce; Lúcio explica | Cartão de h.h (— h, R$ — /h) |
| 9–10,6 s | Comemora | Selo GANHO "h.h da equipe do PO · — h" |
| 10,6–12 s | Volta ao neutro e segura | — |

## Fala proposta (não gravada)
"E quando o projeto pede obra na rede? Entra o PO: implantação de religador, regulador de tensão e chave SF6."

## Decisões
- Trilha com **6 etapas** nos blocos 5 e 6 (1–4 verdes).
- Equipamentos são placeholders low-poly (sem GLB). Se o diretor quiser close, encomendar modelo ao agente `forma`.
- Render de validação: rascunho a 1/4 da resolução, sem pós. Render final: diretor.

## Pendências
- Números: tempo na atividade, quem trabalha e valor da hora, h.h economizado (selo).
- Fala (1 take) + lip sync.
- Título quebra em 2 linhas ("…RA, BRT e / SF6"): aceitar ou encurtar.

## Histórico
- v1: cena, equipamentos, UI e rascunho.
- v2: UI migrada para `src/numeros/UIParte1.tsx`; trilha com 6 etapas via `ETAPAS_6` (não renderizado).

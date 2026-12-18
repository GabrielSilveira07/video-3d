# Bloco 3: Viabilidade em campo

Parte 1 ("Como é hoje"), 20,5–37 s do roteiro. Composição `Parte1-Bloco03` (`src/cenas/parte1/Bloco03.tsx`), 495 quadros = 16,5 s, 1080×1920, 30 fps.

## Arquivos desta pasta
| Arquivo | O que é |
|---|---|
| `bloco03_final.mp4` | Render final (lente completa) |
| `bloco03_rascunho.mp4` | Rascunho (escala 0,5, sem pós-processamento) |
| `parte1_bloco03.mp3` | Fala do Lúcio (1 take, "Zel - Hero", `eleven_v4`, `[cheerful]`) |
| `parte1_bloco03.palavras.json` | Timestamps das palavras (lip sync) |
| `stills/` | Momentos-chave |

## Sequência
1. Sala (`Escritorio`), plano `inteiro`: balão "Ainda faltou?" e "Bora pra campo!".
2. Lúcio anda até a janela; a câmera atravessa o vidro (clarão).
3. Rua (`Urbano`, perto do poste): "O projetista vai até o local e levanta as coordenadas."
4. Cartão: Viabilidade de Campo R$ 189,81 + Projeto com o Elaborador R$ 46,46 = **R$ 236,27** por protocolo (hoje: R$ 338,50). Pin no "coordenadas".
5. Selo: **GANHO de R$ 102,23 por protocolo (−30,2%)**, base "Viabilidade de Campo + Elaborador".
6. Clarão de volta à sala, plano `inteiro`.

## Continuidade
- **Início:** pose `neutro`, expressão `sorriso`, plano `inteiro`.
- **Fim:** pose `neutro`, expressão `sorriso`, de frente para a câmera, em `PONTOS_ESCRITORIO.janela`, plano `inteiro`. A trilha mostra a etapa 3 em amarelo.

## Decisões aprovadas
- Valores do roteiro (R$ 102,23, não R$ 102,22).
- Pin sem coordenadas (não há dado real nos anexos).

## Para integração (coordenador)
- `src/cenas/parte1/ui.tsx` (novo): trilha, título, balão, cartão, selo, pin, clarão. Candidato a ir para `src/numeros`.
- Arquivos compartilhados tocados: `src/audio/trilhas.ts` (fala `parte1Bloco03`) e `src/Root.tsx` (composição).

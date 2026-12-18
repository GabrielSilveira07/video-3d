# Bloco 4: Fábrica de projetos

Parte 1 ("Como é hoje"), 37–48 s do roteiro. Composição `Parte1-Bloco04` (`src/cenas/parte1/Bloco04.tsx`), **330 quadros = 11 s**, 1080×1920, 30 fps.

## Arquivos
| Arquivo | O que é |
|---|---|
| `rascunho_bloco04.mp4` | Rascunho aprovado (540×960, sem pós-processamento, sem áudio) |
| `stills/` | Quadros-chave (f5, f40, f70, f150, f200, f260, f329) e o mosaico |

Render final: com a Direção.

## Sequência
1. Sala 3, junto à janela (onde o Bloco 3 termina), plano `inteiro`.
2. Lúcio vira e anda na diagonal; a câmera atravessa a parede para a direita até a sala 4 (Escritório repetido em +X = 14). A trilha passa para a etapa 4.
3. Título "**Fábrica de projetos**: o projeto é montado".
4. Cartão: Projeto hoje (80 min) R$ 148,69 · Com o Elaborador (25 min) R$ 46,46.
5. Selo: **GANHO R$ 102,23 por projeto (−55 min, −68,75%)**. Valores do roteiro (mesma decisão do Bloco 3).

Poses: `neutro` → caminhada → `apresentando` → `explicando` → `comemorando` → `neutro`.

## Continuidade
- **Início:** `neutro` + `sorriso`, em `PONTOS_ESCRITORIO.janela` (+0,3; +0,1), plano `inteiro`.
- **Fim:** `neutro` + `sorriso`, centro da sala 4, plano `inteiro`.

## Para a Direção
- **Áudio:** fala do roteiro "De volta ao escritório: Fábrica de projetos! Aqui o projeto é montado." ainda não gravada. Tempos marcados: caminhada até ~4,8 s, chegada ("Fábrica de projetos!") ~4,8 s, cartão ~5,5 s, selo ~7,5 s. Ao gravar, passar `fala` no `rostoNoQuadro` e ajustar as marcas aos timestamps.
- UI: usa `src/numeros/UIParte1.tsx` (unificada).
- Arquivos compartilhados tocados: só `src/Root.tsx` (registro da composição).

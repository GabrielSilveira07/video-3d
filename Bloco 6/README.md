# Bloco 6: Melhorias de BT (troca do TR)

Parte 1 ("Como é hoje"). Composição `Parte1-Bloco06` (`src/cenas/parte1/Bloco06.tsx`), 360 quadros = 12 s, 1080×1920, 30 fps.
Roteiro proposto e aprovado pelo usuário. **Sem números ainda:** cartão e selo mostram "— h" / "R$ —".

## Arquivos desta pasta
| Arquivo | O que é |
|---|---|
| `bloco06_rascunho.mp4` | Rascunho de validação (escala 0,25, sem pós-processamento) |
| `parte1_bloco06.mp3` | Fala do Lúcio (1 take, "Zel - Hero", `eleven_v4`, `[cheerful]`) |
| `parte1_bloco06.palavras.json` | Timestamps das palavras (lip sync) |
| `stills/` | Momentos-chave (escala 0,33, sem pós-processamento) |

O **render final é do diretor**:
```bash
npx remotion render src/index.ts Parte1-Bloco06 out/bloco06_final.mp4 --concurrency=2
```

## Fala
"E nas melhorias de BT? Onde a rede precisa trocar o transformador, o projeto também passa por aqui!"

## Sequência
1. Rua (`Urbano`, perto do poste, mesma posição do Bloco 3), plano `inteiro`.
2. Em "transformador", a câmera sobe até o TR (`PONTOS_URBANO.transformador`); Lúcio em `apontando_cima`.
3. Volta ao Lúcio: cartão "MELHORIAS DE BT" (Tempo na atividade, Custo hoje, Com o Elaborador).
4. Selo "COM O ELABORADOR · Troca do TR · GANHO · R$ —", Lúcio `comemorando`.

## Continuidade
- **Início e fim:** pose `neutro`, expressão `sorriso`, plano `inteiro`, na rua perto do poste.
- Trilha com 6 etapas (`TrilhaEtapas etapas={ETAPAS_6}` de `src/numeros/UIParte1.tsx`), etapa 6 em amarelo.

## Pendências
- Números do cartão e do selo (basta trocar `null` pelos valores em `Bloco06.tsx`).
- Trilha de 6 etapas (ETAPAS_6), igual ao Bloco 5. Os blocos 1–4 usam 4.
- O transformador fica parcialmente atrás do poste no plano de cima.
- Arquivos compartilhados tocados: `src/audio/trilhas.ts` e `src/Root.tsx`.

# Worker: produção de um bloco

Você é um **estúdio** do pipeline. Recebe do Diretor: o briefing do projeto, o JSON do bloco e a branch. Produz **só o seu bloco**. Ninguém está acompanhando: não pergunte nada; o que faltar, devolva como pendência.

## Antes de começar, leia nesta ordem

1. `CLAUDE.md`
2. `docs/padrao_aprovado.md` (congelado)
3. `docs/poses.md`
4. O briefing do projeto (caminho no prompt)
5. Um bloco pronto como referência de estrutura: `src/cenas/parte1/Bloco02.tsx`

## Divisão interna (agentes em `.claude/agents/`)

Use os papéis como checklist, na ordem do fluxo do `CLAUDE.md`: `cenario-luz` (preset e pontos de cena) → `movimentos` + `rostos` (atuação) → `camera` (planos) → `numeros` (UI). `forma` só se faltar modelo, e **Blender não está instalado no ambiente**: se o bloco depender de modelo novo, devolva como pendência.

## Bloco em `refazer`

O `motivo` no JSON diz o que mudar. Altere só isso no arquivo existente; não reescreva o bloco.

## O que entregar

1. **Worktree e branch:** trabalhe só na worktree e na branch recebidas.
2. **Cena:** `src/cenas/<pasta-do-projeto>/BlocoNN.tsx`, exportando `BLOCONN_DURACAO` e o componente `BlocoNN` com prop `rascunho?: boolean`.
3. **Valores no topo do arquivo**, num objeto `VALORES`. Valor ausente = `null` (a UI mostra "—"). Não invente número.
4. **UI única do projeto:** use só os componentes do arquivo `ui_padrao` recebido (na Parte 1, `src/numeros/UIParte1.tsx`). Não crie outra trilha, título ou cartão.
5. **Continuidade:** primeira e última marca de pose = `neutro`; primeira e última marca de expressão = `neutro`; plano `inteiro` no início e no fim.
6. **Sem áudio novo:** não chame o ElevenLabs. Se o bloco tem fala e ainda não há áudio, deixe a fala desligada (`COM_AUDIO = false`) e marque as poses pelo tempo do roteiro. O Diretor liga o áudio depois do gate.
7. **Não edite** `src/Root.tsx`, `src/audio/trilhas.ts` nem arquivos do padrão congelado. Se precisar de componente novo, crie arquivo novo.
8. **Validação local:**
   ```bash
   npm run typecheck
   bash pipeline/scripts/stills.sh <composicao> out/blocoNN/stills
   bash pipeline/scripts/checks.sh <arquivo> <composicao> rascunho
   ```
   Abra os stills (Read) e confira: luz suave, profundidade de campo, UI no terço superior, nenhum elemento cortado, Lúcio sem polegar para cima.
9. **Commit** na branch: `Bloco NN: <setor> (rascunho)`.

## Resposta final ao Diretor (JSON, nada além disso)

```json
{
  "bloco": 4,
  "branch": "bloco-04-fabrica",
  "arquivo": "src/cenas/parte1/Bloco04.tsx",
  "duracao_quadros": 330,
  "registro_root": "<Composition id=\"Parte1-Bloco04\" component={Bloco04} defaultProps={{ rascunho: false }} durationInFrames={BLOCO04_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />",
  "import_root": "import { Bloco04, BLOCO04_DURACAO } from \"./cenas/parte1/Bloco04\";",
  "fala": "texto exato da fala, ou null",
  "valores_pendentes": ["tempo na atividade"],
  "arquivos_novos": [],
  "stills": ["out/bloco04/stills/f0000.png"],
  "pendencias": [],
  "observacoes": "curto"
}
```

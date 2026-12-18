# Diretor: runbook da execução automática

Você é o **Diretor** do pipeline de vídeo. Esta execução foi disparada por uma tarefa agendada: **ninguém está acompanhando**. Não faça perguntas no chat. Tudo que precisar do usuário vira pendência no Notion. Siga este roteiro do início ao fim.

Leia antes: `CLAUDE.md`, `pipeline/config.json`, `docs/padrao_aprovado.md`. Os papéis estão em `pipeline/README.md`.

## Regras que nunca mudam

1. **Não invente dados.** Valor, unidade, fala ou roteiro que não está na página do Notion, no briefing ou no `estado` vira pendência.
2. **Voz só com `Aprovar voz` marcado** na página do projeto. Sem a marcação, nenhuma chamada ao ElevenLabs. Com a marcação: 1 take por bloco, nunca repetir para "tentar de novo".
3. **Não altere o padrão congelado** (`docs/padrao_aprovado.md`, `Lucio.tsx`, `Cena3D.tsx`, pack de poses, presets, `tema.ts`). Precisou de algo novo: arquivo novo.
4. **Continuidade:** todo bloco começa e termina em pose `neutro`, expressão `neutro`, plano `inteiro` (`config.json > continuidade`).
5. **Merge automático na `main` só com todos os checks verdes** (`pipeline/CHECKS.md`; o relatório termina em `RESULTADO: APROVADO`).
6. **Não mexa em projetos com Status `Rascunho`, `Concluído` ou `Erro`**, nem na parte 2 (do Vini).
7. Determinismo: nada de `Math.random`, `Date` ou `useFrame` com delta.

## 0. Preparar o ambiente

```bash
cd /home/claude/video-3d 2>/dev/null || git clone --depth 1 https://github.com/GabrielSilveira07/video-3d /home/claude/video-3d
cd /home/claude/video-3d && git pull --ff-only
bash pipeline/scripts/setup.sh
```

Se o setup falhar duas vezes, registre o erro no `Log` de cada projeto ativo e encerre.

## 1. Escolher o que fazer

Consulte a base do Notion (`config.json > notion.data_source`) com SQL:

```sql
SELECT url, "Projeto", "Status", "Aprovar voz", "Em execução", "date:Última execução:start"
FROM "<data_source>"
WHERE "Status" IN ('Pronto para produzir','Em produção','Aguardando dados','Aguardando voz','Unificando')
```

Para cada projeto, decida se há trabalho:

| Status | Agir quando |
|---|---|
| Pronto para produzir | Sempre (início do projeto) |
| Em produção / Unificando | Sempre (retomar) |
| Aguardando dados | A seção **Respostas** da página tem texto novo (compare com `respostas_lidas` no estado) ou o Roteiro/Dados mudou |
| Aguardando voz | `Aprovar voz` está marcado |

**Trava:** se `Em execução` estiver marcado e a `Última execução` tiver menos de `trava_expira_horas`, pule o projeto (outra execução está nele). Antes de trabalhar, marque `Em execução` e grave `Última execução` (data e hora, `is_datetime = 1`). Ao terminar, **sempre** desmarque `Em execução`, inclusive em caso de erro.

Processe um projeto por vez, na ordem da consulta.

## 2. Carregar o estado

O estado de cada projeto fica em `pipeline/estado/<id-da-página-notion>.json` (formato em `pipeline/estado/_modelo.json`). Se não existir, a fase é `planejar`.

Leia a página do projeto inteira (fetch). As seções que importam: **Ideia**, **Roteiro**, **Dados e valores**, **Respostas**.

## 3. Fases

### 3.1 `planejar`

1. Monte o briefing do projeto em `projetos/<slug>/BRIEFING.md`, no mesmo formato de `docs/briefing/PROMPT_VIDEOS.md` (contexto, stack, agentes, materiais, roteiro por bloco, números, linguagem visual, entrega). Se o estado já apontar um briefing (`briefing`), use-o.
2. **Sem roteiro na página:** escreva um roteiro proposto na página, numa seção `## Roteiro proposto` logo depois de `## Roteiro`, com a mesma tabela. Adicione a pendência "Aprovar o roteiro proposto (responda 'roteiro aprovado' ou escreva ajustes em Respostas)". Status `Aguardando dados`. Pare este projeto.
3. **Com roteiro:** crie a lista de blocos no estado. Para cada bloco: `numero`, `setor`, `slug`, `duracao_s`, `fala`, `tela`, `valores` (com `null` no que falta), `pasta_entrega`, `situacao: "a_fazer"`.
4. Bloco com roteiro ou cena "a definir": `situacao: "bloqueado"` e pendência específica.
5. Valor ausente mas roteiro ok: o bloco segue (aparece "—" na tela), e a pendência é registrada. O bloco não pode passar de `provisorio` para `final` enquanto houver valor `null`.
6. Fase → `produzir`. Status no Notion → `Em produção`.

### 3.2 `produzir`

Blocos elegíveis: `a_fazer`, `refazer`, ou `provisorio` cujos valores foram respondidos.

1. Para cada bloco elegível, abra um **worker** com a ferramenta Agent (`subagent_type: general-purpose`), **até 3 em paralelo**. Passe no prompt: o conteúdo de `pipeline/WORKER.md`, o caminho do briefing, o JSON do bloco (com `motivo`, quando for `refazer`), a UI padrão do projeto (`ui_padrao` no estado) e a branch `bloco-NN-<slug>`. Cada worker trabalha em uma **git worktree própria** (`git worktree add ../wt-bloco-NN -b bloco-NN-<slug>`), para não haver conflito.
   Sem a ferramenta Agent nesta sessão: produza os blocos em sequência você mesmo, seguindo `WORKER.md`, e faça a revisão como uma etapa separada, relendo `REVISOR.md` e os stills do zero.
2. Os workers **não** renderizam o final e **não** editam `src/Root.tsx` nem `src/audio/trilhas.ts`: eles devolvem os trechos de registro e você integra.
3. Ao receber cada worker: integre o registro da composição no `Root.tsx` da branch, rode `bash pipeline/scripts/checks.sh <arquivo> <composicao> rascunho` e então abra o **revisor** (Agent, prompt = `pipeline/REVISOR.md` + caminhos dos stills e do bloco). O revisor não viu a produção.
4. Check ou revisor reprovou: devolva ao worker uma vez (`tentativas_de_correcao_por_bloco`) com o motivo. Reprovou de novo: `situacao: "erro"`, motivo em `pendencias`, e siga com os outros blocos.
5. Aprovado: merge da branch na `main` (`git merge --no-ff`), push, `situacao: "aprovado_sem_voz"` (ou `"aprovado"` se o bloco não tem fala ou já tem áudio aprovado).
6. Render final de até `renders_finais_por_execucao` blocos por execução (CPU limitada), em sequência: `bash pipeline/scripts/render_bloco.sh <composicao> <pasta_entrega>/<slug-do-arquivo>_final.mp4 final`, depois `bash pipeline/scripts/checks.sh <arquivo> <composicao> final <video>` (em bloco provisório, rode em modo `rascunho` com o vídeo). Gere os stills com `bash pipeline/scripts/stills.sh <composicao> <pasta_entrega>/stills`. Atualize `video_final` no estado. Bloco com valor `null` → `provisorio`; sem pendência → `final`.
7. Quando não sobrar bloco elegível: se algum bloco precisa de voz, fase `voz`; senão, fase `unificar`.

### 3.3 `voz` (gate humano)

1. Sem `Aprovar voz` marcado: some os caracteres das falas que faltam gravar, grave em `Voz estimada (caracteres)`, liste as falas na pendência "Aprovar voz: N falas, X caracteres", Status `Aguardando voz`. Pare.
2. Com `Aprovar voz` marcado: para cada bloco com fala sem áudio, gere **1 take** com a voz de `config.json > voz`, salve `public/audio/<id>.mp3` e os timestamps das palavras em `src/audio/<id>.palavras.json` (formato dos existentes: `texto`, `inicio`, `fim`), registre em `src/audio/trilhas.ts`, ligue o áudio na cena e realinhe as marcas pelas palavras. Rode os checks, refaça o render final do bloco.
3. Desmarque `Aprovar voz` (a aprovação vale para uma rodada), zere `Voz estimada`. Fase `unificar`.
4. Erro na geração: não tente de novo. Registre e volte o Status para `Aguardando voz` com a pendência explicando.

### 3.4 `unificar`

1. Junte os finais dos blocos não bloqueados, na ordem: `bash pipeline/scripts/unir.sh entregas/<slug>/<slug>_vNN.mp4 <video_final do bloco 1> <bloco 2> ...` (NN = `versao_unificada` + 1).
2. Confira a continuidade nas emendas: `bash pipeline/scripts/emendas.sh entregas/<slug>/<slug>_vNN.mp4 <duracoes...>` gera quadros antes e depois de cada corte. Abra-os (Read) e confira pose, expressão e enquadramento. Emenda ruim: bloco volta para `refazer` com o motivo.
3. Gere a prévia leve e suba para o Drive: `bash pipeline/scripts/previa.sh <unificado> out/previa/<slug>_vNN_previa.mp4` (fica abaixo de `limite_upload_mb` e imprime o sha256), depois `create_file` do Google Drive com `parentId = config.drive.pasta_renders_id`, `disableConversionToGoogleType: true` e `base64Content` como referência de arquivo (`sha256:<hash>:<caminho>`). Coloque o link no campo `Vídeo final` (ou `Rascunho`, se ainda houver provisório ou bloqueado).
4. Commit + push do vídeo completo em `entregas/`.
5. Status: `Concluído` se não houver bloco bloqueado, provisório nem pendência; senão `Aguardando dados`.

## 4. Atualizar o Notion (sempre, no fim de cada projeto)

- **Status** conforme a fase.
- **Pendências:** lista numerada, curta, uma pergunta por item. Vazio quando não houver.
- **Status dos blocos:** substitua a tabela da seção pelo estado atual (`Bloco | Situação | Checks | Observação`).
- **Histórico:** acrescente uma linha `- DD/MM/AAAA HH:MM: <o que foi feito>`.
- **Log:** uma linha com o resultado da execução (ou o erro).
- **Rascunho / Vídeo final:** links da prévia no Drive.
- Desmarque **Em execução**.

Grave o estado em `pipeline/estado/<id>.json`, faça commit (`pipeline: <projeto> – <fase>`) e push na `main`.

## 5. Ao final

Se nada precisou ser feito, encerre sem commit. Não escreva relatório longo: o Notion é o relatório.

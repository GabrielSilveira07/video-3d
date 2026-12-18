# Briefing para os chats de produção: vídeo "Como é hoje", por bloco

> **Como usar:** abra um chat do Claude Code por bloco, no repositório `GabrielSilveira07/video-3d`. Cole este arquivo inteiro e, no final, escreva **"Faça o BLOCO N"**. Cada chat entrega só o seu bloco.
> Os anexos estão em `docs/briefing/anexos/` (já estão no repositório; não precisa reenviar).

---

## 1. Contexto

Estamos produzindo vídeos institucionais da Copel em 3D estilizado, protagonizados pelo **Lúcio**, o mascote da Copel. O vídeo conta, setor por setor, como um protocolo de atendimento anda hoje dentro da empresa, quanto tempo e quanto custo cada etapa consome, e quanto se ganha com o **Elaborador**. Nos anexos de custo, o Elaborador aparece como "White Rabbit". Na tela, use sempre **"Elaborador"**, como no roteiro.

- **Formato:** Reels vertical 1080×1920, 30 fps.
- **Parte 1 ("Como é hoje"):** feita aqui, em blocos.
- **Parte 2:** o Vini está fazendo. **Não mexa na parte 2.**
- **Referência de como os vídeos estão sendo construídos:** `anexos/04_referencia_parte1_como_e_hoje.mp4`. Os quadros principais estão em `anexos/05_referencia_quadros.png`.

## 2. Stack e papéis

| Ferramenta | Papel |
|---|---|
| **Claude Code (você)** | Gerencia o projeto, coordena as outras ferramentas e escreve o código |
| **Three.js** (R3F + drei + postprocessing) | Gráficos 3D: ambientes, personagens, objetos, luz e lente |
| **Remotion** | Organização da animação, sincronização com o áudio e render final |
| **ElevenLabs** (MCP) | Áudio: narração do Lúcio e efeitos sonoros |
| Blender (`bpy`, headless) | Modelagem procedural → GLB em `public/models` (só se precisar de modelo novo) |

## 3. Agentes (`.claude/agents/`)

Divida o trabalho entre eles e siga as regras de cada um:

1. **forma:** modelos 3D (Blender → GLB).
2. **cenario-luz:** ambientes, presets, luz, céu, névoa e materiais.
3. **numeros:** cartões de custo, contadores, selo de GANHO, trilha de etapas e títulos.
4. **rostos:** expressões e lip sync.
5. **movimentos:** poses, caminhada e gestos.
6. **camera:** planos, movimentos de câmera, profundidade de campo.

**Regra visual (inegociável):** iluminação suave, cores estilizadas e profundidade de campo. São elas que fazem ambientes pequenos parecerem maiores e mais reais.

## 4. Antes de começar: leia, nesta ordem

1. `CLAUDE.md`: regras do projeto, stack, comandos e validação.
2. `docs/padrao_aprovado.md`: **padrão aprovado e congelado**. Cobre personagem, rosto animado, voz, visual e presets. Não altere nada dele sem aprovação.
3. `docs/poses.md`: pack de poses, caminhada e gestos, com exemplos de código.
4. `docs/decupagem_beyond_copel.md`: exemplo de decupagem e do estilo de UI (trilha de etapas, pill, título com destaque).
5. Os anexos deste briefing.

## 5. Como usar os materiais do repositório

| Material | Onde | Como usar |
|---|---|---|
| Moldura 3D | `src/cenas/Cena3D.tsx` | Toda cena usa `<Cena3D camera foco clima>`. Ela já garante céu, luz, névoa, desfoque e lente. Use `rascunho` **só** para testes rápidos. |
| Personagem | `src/personagens/Lucio.tsx` | `<Lucio pose={pose} rosto={rosto} posicao={...} />` |
| Rosto | `src/rostos/animacao.ts` | `rostoNoQuadro(frame, fps, { marcas, fala })`. Já inclui piscadas, boca por sílaba e micro-movimento. Expressões: `src/rostos/expressoes.json`. |
| Poses | `src/movimentos/pack.ts` | `poseNoQuadro(frame, marcas)`. São 18 poses com transição suave. Combine com `parado`, `andar`, `aceno`, `acentosFala` e `reacaoTroca` usando `combinar(...)`. |
| Caminhada | `src/movimentos/poses.ts` | `andar()` + `velocidadeAndar(pps)` para o deslocamento, assim o pé não desliza. |
| Câmera | `src/camera/camera.tsx` | `usePlanos()`: `geral`, `inteiro`, `medio`, `close`. No Reels, o terço superior fica livre para a UI. |
| Cenários | `src/cenario/presets/` | `Escritorio` (clima `"interno"`), `Urbano` e `Rural`. Cada um tem pontos de cena nomeados (`PONTOS_*`). **Reutilize os presets, não crie cenário do zero.** |
| Peças | `src/cenario/pecas/` | Casa, rede elétrica, poste, mobiliário, móveis de escritório, veículos, vegetação. |
| Números | `src/numeros/` | `formato.ts` formata em pt-BR ("R$ 338,50", "R$ 1,2 MILHÃO"). `Contador.tsx` faz a contagem animada. |
| Áudio | `src/audio/trilhas.ts` | Registre a fala e salve os timestamps das palavras (`*.palavras.json`). O lip sync depende deles. |
| Tokens | `src/estilo/tema.ts`, `src/estilo/materiais.ts` | Cores e luz vêm **só** daqui. Não coloque cor fixa direto na cena. |

**Voz do Lúcio (fixa):** "Zel - Hero" (`O4zHchxaTYyyLhoM3tNt`), modelo `eleven_v4`, tom `[cheerful]`.
- **Peça aprovação do usuário antes de gerar.** Gerar voz gasta créditos.
- Nunca repita uma geração para "tentar de novo".
- Gere 1 take por bloco.

**Regras técnicas:**
- Animação determinística: tudo é função do frame, sem `Math.random` e sem `Date`.
- Mudanças em objetos 3D vão em `useLayoutEffect`.
- Assets sempre locais, em `public/`.

## 6. Ordem do storytelling

O protocolo percorre os setores nesta ordem. **A narrativa de cada setor é de h.h (homem-hora):**
- o tempo que o protocolo fica naquela atividade;
- quem trabalha nela e o valor da hora;
- quais h.h o Elaborador economiza ali.

> 🚫 **Números grandes de resultado ficam com o Vini (parte 2).** Isso inclui totais por protocolo, economia anual, percentuais de redução e valores em milhões. Nos blocos da parte 1 **não entram** "R$ 2.069.850,81", "R$ 5.366.264,88", "−78,3%", "R$ 338,50 → R$ 73,46" nem nada parecido. Só no fim do vídeo aparece o número grande, e quem faz é o Vini.

| # | Setor | O que acontece | h.h mostrado no cartão | Saving de h.h com o Elaborador (selo) |
|---|---|---|---|---|
| 1 | **Análise técnica** | Todo protocolo começa aqui. Com todas as informações, o Elaborador resolve sozinho. | Tempo na atividade + valor da hora do Analista | **Saving total** de hh: só o valor da hora do Analista |
| 2 | **BackOffice** | Faltou informação: o BackOffice liga para o cliente e busca as **coordenadas**. O protocolo vem da Análise técnica por falta de dados. | Hora do Analista + BackOffice | **Saving parcial**: (hora do Analista + BackOffice) |
| 3 | **Viabilidade em campo (levantamento)** | O BackOffice não conseguiu as informações do escritório: o projetista vai a campo levantar as **coordenadas**. | Hora do Analista + HH do Projetista + ida a campo | **Saving parcial**: (hora do Analista + HH do Projetista) |
| 4 | **Fábrica de projetos** | De volta ao escritório: o projeto é montado. | Hora do Analista + Viabilidade de campo | **Saving parcial**: (hora do Analista + Viabilidade de campo) |
| 5 | **Obras do PO** | Implantação de **RA / BRT / SF6** | A definir com o usuário | A definir |
| 6 | **Melhorias de BT** | Onde houver **troca do TR** | A definir com o usuário | A definir |

## 7. Roteiro da parte 1 (fonte: `anexos/03_roteiro_parte1_teams.png`)

O cenário é um **prédio em corte**, com uma sala para cada setor. O Lúcio anda de uma sala para a outra. No alto da tela, uma trilha mostra as etapas de 1 a 4.

| Bloco | Tempo | Cena | Fala do Lúcio | Na tela |
|---|---|---|---|---|
| **1. Análise técnica** | 0–9 s | Lúcio na primeira sala | "Todo protocolo começa aqui, na Análise técnica. Se tiver todas as informações, o Elaborador resolve sozinho!" | Título "Tudo começa na **Análise técnica**". Cartão de h.h: tempo na atividade (h) e valor da hora do Analista. Selo GANHO: "h.h do Analista". |
| **2. BackOffice** | 9,5–20 s | Aparece o balão "Faltou informação?" e ele anda até a segunda sala | "Faltou informação? Então ele vai pro BackOffice. O BackOffice liga pro cliente e busca as coordenadas." | Cartão de h.h: tempo na atividade (h), hora do Analista e hora do BackOffice. Selo GANHO: "h.h do Analista + BackOffice". |
| **3. Viabilidade em campo** | 20,5–37 s | Balão "Ainda faltou?". Ele vai até a janela, a câmera atravessa o vidro e ele aparece na rua, perto do poste. Depois a câmera volta pela janela até a sala. | "Ainda faltou? Bora pra campo! O projetista vai até o local e levanta as coordenadas." | Cartão de h.h: tempo na atividade (h), hora do Analista, HH do Projetista e ida a campo. Selo GANHO: "h.h do Analista + Projetista". |
| **4. Fábrica de projetos** | 37–48 s | Ele anda até a última sala | "De volta ao escritório: Fábrica de projetos! Aqui o projeto é montado." | Cartão de h.h: tempo por projeto, **80 min hoje → 25 min com o Elaborador**, com a barra das atividades (desenhar, orçar, interpretar...). Selo GANHO: "−55 min por projeto". |
| **5. Obras do PO** | a definir | Implantação de RA / BRT / SF6 | a definir | a definir |
| **6. Melhorias de BT** | a definir | Troca do TR | a definir | a definir |

## 8. Números de referência (anexos 01 e 02)

> Use esta seção **só como fonte dos valores de h.h por setor** (tempo e valor/hora). Os totais e as economias anuais abaixo são **contexto e ficam com o Vini**. Não os coloque na tela dos blocos.

Base do cálculo: **20.247** processos de atendimento ao consumidor com até 3 postes, respondidos em 2026.

**Rota hoje** (por protocolo): Viabilidade de Campo R$ 189,81 + Projeto da Fábrica R$ 148,69 = **R$ 338,50**. No ano, ×20.247 = **R$ 6.853.609,50**.

| Rota | Por protocolo | No ano | Economia no ano | Redução |
|---|---|---|---|---|
| 1. Viabilidade de Campo + Elaborador | R$ 189,81 + R$ 46,46 = **R$ 236,27** | R$ 4.783.758,69 | **R$ 2.069.850,81** (R$ 102,23 a menos por protocolo) | −30,2% |
| 2. Levantamento BackOffice + Elaborador | R$ 27,00 + R$ 46,46 = **R$ 73,46** | R$ 1.487.344,62 | **R$ 5.366.264,88** (R$ 265,04 a menos por protocolo) | −78,3% |

**Fábrica de projetos / App Orçamentador** (anexo 02; base: 1.097 orçamentos não aprovados em jul/2026, jornada de 480 min):

| | Antes | Com o App |
|---|---|---|
| Tempo por orçamento | **80 min**: desenhar 35, orçar 20, interpretar 13, impressão 5, movimentar 5, workflow 2 | **25 min**: desenhar 0, orçar 5, interpretar 13, impressão 3, movimentar 2, workflow 2 |
| Orçamentos por dia | 6 por projetista | — |
| Custo por orçamento | R$ 148,69 | R$ 46,47 |
| Gasto por mês | R$ 163.112,93 | R$ 50.977,59 |

Economia: R$ 102,22 por orçamento, **R$ 112.135,34 por mês** e **R$ 1.345.624,08 por ano**. Libera cerca de **12.067 h/ano** (~1.006 h/mês). O tempo cai 55 min por orçamento (−68,75%).

> ⚠️ **Divergências para confirmar com o usuário antes de fixar na tela** (não invente valores):
> - O custo com o App aparece como **R$ 46,47** no anexo 02 e como **R$ 46,46** no roteiro e no anexo 01.
> - O ganho aparece como **R$ 102,22** e como **R$ 102,23**.
> - **Faltam os valores de h.h de todos os setores:** tempo na atividade e valor/hora do Analista, do BackOffice e do Projetista, além do custo da ida a campo. A referência usa "— h" e "R$ —". Peça os números ao usuário. Os anexos trazem custos por protocolo, não h.h.
> - **Blocos 5 e 6:** sem roteiro nem valores. Proponha o roteiro e peça aprovação.

## 9. Linguagem visual (siga a referência `anexos/04` e `anexos/05`)

- **Trilha de etapas no topo:** círculos numerados de 1 a 4, um por setor. A etapa atual fica em **amarelo**, as concluídas em **verde** com check.
- **Título:** branco, com a palavra-chave em destaque **amarelo**. Exemplos: "Tudo começa na **Análise técnica**", "**BackOffice:** contato com o cliente".
- **Cartão de h.h:** cabeçalho escuro com o nome do setor e linhas "Tempo na atividade — h" e "Hora do [quem trabalha] … R$/h". Os valores entram com contagem animada e são **pequenos**: valores por hora, não totais.
- **Selo GANHO:** verde, no rodapé. Texto "COM O ELABORADOR · **GANHO** · [h.h economizado: de quem / quanto tempo]". Sem valores grandes em reais, que ficam no final do Vini.
- **Balões de pergunta:** "Faltou informação?" e "Ainda faltou?", em laranja e com entrada com molejo.
- **Cenário:** preset `Escritorio` para as salas e preset `Urbano` para o campo (rua, poste, coordenadas). A transição entre os dois passa pela janela.
- **Atuação:**
  - O Lúcio anda entre as salas com `andar()`.
  - Use as poses do pack: `explicando`, `apontando`, `apresentando`, `pensativo` e `comemorando` no GANHO.
  - As expressões acompanham a fala.
  - O Lúcio **não** fica com o polegar para cima: o modelo atual tem braços com cotovelo e mãos relaxadas.

## 10. Entrega de cada chat (um bloco por chat)

1. **Branch própria:** `bloco-0N-<setor>` (ex.: `bloco-02-backoffice`), para os chats paralelos não entrarem em conflito.
2. **Composição própria:** `src/cenas/parte1/Bloco0N.tsx`, registrada no `Root.tsx` como `Parte1-Bloco0N`, em 1080×1920 e 30 fps, com a duração do roteiro.
3. **Não altere arquivos compartilhados** (pack de poses, presets, `Cena3D`, `tema.ts`, Lúcio). Se precisar de algo novo, crie em arquivo novo e **avise no resumo**, para o coordenador integrar.
4. **Áudio:** peça aprovação, gere 1 take, salve `public/audio/parte1_bloco0N.mp3` e os timestamps em `src/audio/parte1_bloco0N.palavras.json`, e registre em `trilhas.ts`.
5. **Validação:**
   - Rode `npm run typecheck`.
   - Renderize imagens dos momentos-chave e mande para aprovação.
   - Depois, faça um render de rascunho (`--scale=0.5`, `Cena3D rascunho`). Mande.
   - Só após aprovação, faça o render final.
6. **Commit e push** na branch. No resumo final, informe:
   - a duração do bloco;
   - a pose e a expressão em que o Lúcio **termina**, para o bloco seguinte começar igual e a montagem ficar contínua;
   - as pendências.

**Continuidade entre blocos:** cada bloco começa na pose `neutro` e com a expressão `sorriso`, com a câmera no plano `inteiro` da sala do setor. Termina igual, exceto quando o roteiro mandar outra coisa. Isso permite emendar os blocos sem corte seco.

---

**Para começar:** "Faça o BLOCO N" (1 a 6).

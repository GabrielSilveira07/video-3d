# Pipeline automático de vídeo

Você manda a ideia pelo Notion; o pipeline planeja, produz os blocos em paralelo, confere, junta e devolve o link do vídeo. Você só entra para responder pendências e aprovar a voz.

## Como usar (pelo Notion, inclusive no celular)

1. Abra a base **[Projetos de vídeo](https://app.notion.com/p/43a21679e5b281448e99f359aa87aa33)** e crie uma página nova pelo modelo **Novo vídeo**.
2. Preencha **Ideia**. **Roteiro** e **Dados e valores** são opcionais: sem roteiro, o Diretor propõe um e pede aprovação.
3. Arquivos grandes (vídeos de referência): coloque numa pasta do Google Drive e cole o link em **Referências (Drive)**.
4. Mude o **Status** para **Pronto para produzir**.
5. Acompanhe pela página:
   - **Pendências** mostra o que o pipeline precisa de você. Responda na seção **Respostas** do corpo da página.
   - **Aguardando voz**: confira a estimativa em **Voz estimada (caracteres)** e marque **Aprovar voz**. Sem essa marcação, nenhum crédito do ElevenLabs é gasto.
   - **Status dos blocos** e **Histórico** mostram o andamento.
   - **Rascunho** / **Vídeo final** trazem o link da prévia no Drive (720p, leve). O vídeo em 1080×1920 fica no repositório, em `entregas/` (ou na pasta do bloco, na Parte 1).

O pipeline roda sozinho a cada hora. Não precisa abrir conversa nem fazer push.

## Como funciona por dentro

```
Notion (ideia) ─▶ Diretor ─▶ plano de blocos ─▶ workers em paralelo (1 por bloco, branch própria)
                    ▲                                   │
                    │                          checks automáticos + revisor independente
                    │                                   │ verde
              pendências / voz ◀── gate ◀── merge na main ─▶ render final ─▶ união + emendas ─▶ prévia no Drive
```

| Papel | Arquivo | Faz |
|---|---|---|
| Diretor | `DIRETOR.md` | Lê o Notion, planeja, despacha, integra, une, atualiza o Notion |
| Worker (estúdio) | `WORKER.md` | Produz um bloco usando os agentes de `.claude/agents/` |
| Revisor | `REVISOR.md` | Aprova ou reprova o bloco sem ter visto a produção |
| Checks | `CHECKS.md`, `scripts/checks.sh` | Typecheck, continuidade, formato, determinismo, valores, vídeo |

- **Estado** de cada projeto: `pipeline/estado/<id-da-página>.json`. Uma execução que cair retoma da última fase gravada.
- **Configuração**: `pipeline/config.json` (formato, continuidade, voz, IDs do Notion e do Drive, limites).
- **Trava**: o campo **Em execução** evita duas execuções no mesmo projeto. Não mexa nele.

## Regras fixas

- Não inventa dado: o que falta vira pendência. Valor ausente pode sair como "—" só em versão provisória.
- Voz só com **Aprovar voz** marcado; 1 take por bloco.
- Merge automático na `main` quando os checks e o revisor aprovam.
- Continuidade: todo bloco começa e termina em pose `neutro`, expressão `neutro`, plano `inteiro`.
- Padrão congelado (`docs/padrao_aprovado.md`) não muda sem aprovação.

## Limites conhecidos

- **Blender não está no ambiente**: bloco que precise de modelo 3D novo vira pendência.
- **CPU de 2 núcleos**: o código dos blocos é feito em paralelo, mas os renders finais saem em sequência (até 3 por execução, ~1–2 s por quadro).
- **Drive**: o conector aceita arquivos de até ~7 MB, por isso o Drive recebe a prévia em 720p e o 1080p fica no Git. O armazenamento definitivo dos vídeos grandes ainda está em aberto.

## Rodar à mão

```bash
bash pipeline/scripts/setup.sh
bash pipeline/scripts/checks.sh src/cenas/parte1/Bloco02.tsx Parte1-Bloco02 rascunho
bash pipeline/scripts/stills.sh Parte1-Bloco02 out/bloco02/stills
bash pipeline/scripts/render_bloco.sh Parte1-Bloco02 out/bloco02.mp4 final
bash pipeline/scripts/unir.sh out/unido.mp4 "Bloco 1/parte1_bloco01.mp4" "Bloco 2/bloco02_final.mp4"
bash pipeline/scripts/emendas.sh out/unido.mp4 9 10.5
bash pipeline/scripts/previa.sh out/unido.mp4 out/previa.mp4
```

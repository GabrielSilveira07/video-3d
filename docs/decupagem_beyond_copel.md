# Decupagem: Beyond Copel 2027 (Reels)

Fonte: `inputs/referencia_beyond_copel_reels.mp4`, com 1080×1920 a 30 fps, 46,5 s e áudio só de SFX (sem narração). As transições entre blocos são suaves, sem corte seco. Quadros-chave estão em `frames/`.

## Elementos fixos da tela

| Elemento | Descrição | Agente |
|---|---|---|
| Barra de progresso | Segmentada (6 etapas), no topo, avança por bloco | numeros |
| Pill "ETAPA N" | Amarela, acima do título | numeros |
| Título | Branco, com a palavra-chave em amarelo | numeros |
| Selo | Pill "BEYOND COPEL 2027" na abertura e no fechamento | numeros |

## Blocos

| # | Tempo | Título | Ação | Elementos 3D | UI | Agentes |
|---|---|---|---|---|---|---|
| 0 | 0–4 s | "E se o projeto elétrico se fizesse **sozinho**?" | Técnico com tablet na rua | Técnico (capacete amarelo, tablet), poste, casa com pin, satélite, sol, nuvens | Título, selo | forma, cenario-luz, camera |
| 1 | 4–9 s | ETAPA 1 "Tudo começa no APP **Orçamentador**" | Analista na mesa preenche checklist | Analista (escritório), mesa, monitor | Checklist (Postes e estruturas, Cabos e conectores, Transformador, Mão de obra), barra de progresso, "Orçamento pronto" | forma, movimentos, numeros |
| 2a | 9–14,5 s | ETAPA 2 "Coordenadas direto do **campo**" | Técnico anda e usa o tablet | Técnico, poste, casa | Pins de GPS "-25.0945, -50.1633", "Novo poste" e "Cliente" | movimentos, numeros, camera |
| 2b | 14,5–20 s | "...ou sem sair do **escritório!**" | Monitor mostra a cena de campo, que vira mapa ou satélite, com clique nos pins | Escritório, monitor | Mapa com pins clicáveis | cenario-luz, numeros |
| 3 | 20,5–26,5 s | ETAPA 3 "O projeto elétrico sai **sozinho**" | Mapa top-down, a rede é desenhada sozinha | Mapa de quadras | "Gerando projeto elétrico...", checklist Projeto (Postes, Rede, Transformador, Ramal), pill "AUTOMÁTICO", linha vermelha da rede, feixe verde de varredura, "Projeto gerado" | cenario-luz, numeros, camera |
| 4 | 27–30,5 s | ETAPA 4 "O projetista confere e **valida**" | Projetista com lupa no monitor | Projetista, monitor, lupa | Carimbo "VALIDADO" | forma, movimentos, rostos |
| 5 | 31–36,5 s | ETAPA 5 "Bora pra **obra!**" | Equipe ergue o poste e instala o TR, a casa acende | 2 eletricistas (laranja), caminhão, poste, transformador, cabo, casa | — | forma, movimentos, cenario-luz |
| 6 | 37–41,5 s | ETAPA 6 "Cálculo da PF e **carta enviada**" | Cliente recebe o envelope | Cliente (rosa), envelope | Checklist "Participação Financeira" (Orçamento, Projeto validado, Obra concluída, Cálculo da PF), check | forma, rostos, numeros |
| 7 | 42–46,5 s | "Do orçamento à carta em **um só fluxo**" | Fechamento | Fundo azul-marinho | Diagrama de 6 nós (Orçamento, Coordenadas, Projeto, Validação, Obra, PF e carta), nó 3 em amarelo, selo | numeros |

## SFX (segundos)

0.00–0.16, 0.71–0.82, 1.02–1.51, 3.52–3.83, 4.26–4.89, 5.12–5.59, 5.82–6.30, 6.53–7.01, 7.18–9.00, 9.31–9.80, 11.38–12.02, 12.82–12.94, 13.75–13.87, 15.22–15.33, 15.86–16.34, 18.34–18.48, 19.17–19.31, 19.99–20.13, 21.31–21.63, 22.06–26.26, 26.48–26.80, 27.22–27.71, 29.30–30.78, 31.16–34.24, 35.37–36.84, 37.07–38.63, 38.82–39.19, 39.51–45.76

Os eventos casam com a entrada dos itens da UI: pops, checks, whooshes de transição e cliques nos pins. Os trechos longos são texturas: 22–26 s é a varredura do projeto e 31–34 s é a obra.

## O que falta construir

- **Personagens:** técnico de campo, analista, projetista, 2 eletricistas e cliente. Partem da base do Lúcio, trocando roupa, capacete e cores, com o mesmo rig e o kit de rostos.
- **Objetos:** tablet, mesa, cadeira, monitor, lupa, caminhão, envelope, pin de localização e satélite.
- **Ambientes:** rua (o bairro atual serve de base), escritório e mapa top-down.
- **UI:** barra de etapas, pill, título com destaque, checklist, barra de progresso, pins, carimbo e diagrama de fluxo.
- **Áudio:** cerca de 10 SFX distintos via ElevenLabs (pop, check, whoosh, clique, digitação, scanner, caminhão, carimbo, ding de envio).

## Pontos em aberto

- **Protagonista:** o Lúcio entra como protagonista, no lugar do técnico genérico, ou os personagens seguem a referência?
- **Voz:** o vídeo leva narração do Lúcio ou fica só com SFX, como a referência?

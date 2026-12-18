# Padrão aprovado: base de todos os vídeos

Aprovado em 17/12/2026 com o demo `DemoLucio` (Reels). Todo vídeo novo parte deste padrão. Para mudar qualquer item, é preciso aprovação explícita. A versão de referência no git é a branch `padrao-v1`, um retrato congelado do padrão. A `main` continua evoluindo.

## Personagem
- **Modelo:** Lúcio (`public/models/lucio.glb`, gerado por `scripts/build_lucio.py`), com 1,76 m de altura. Revisão de acabamento aprovada em 18/12/2026 (pivôs inalterados).
- **Equipamento:** capacete branco com verniz, emblema laranja, pala frontal e nervura central; jugular preta descendo pela lateral até o queixo; óculos de proteção envolventes na altura dos olhos, com aro preto, separados do capacete.
- **Roupa:** macacão azul com silhueta lisa e detalhes em textura (`scripts/textura_uniforme.py` → `blender/texturas/`): zíper, costuras, bolsos com lapela, cinto com fivela, faixa refletiva no peito e pala nas costas. Membros afunilados com trama de tecido e faixas refletivas em relevo leve. Regra: detalhe de roupa vai para a textura, não para a geometria.
- **Mãos:** luvas brancas em peça única (remesh em voxel), com cano, palma, quatro dedos levemente curvados e polegar.
- **Botas:** pretas, com cano, biqueira e sola separada.
- **Rosto:** decal do kit de 50 expressões, em duas camadas (olhos/sobrancelhas e boca). As bordas são limpas, sem halo.

## Rosto animado
- Nas cenas, o rosto vem sempre de `rostoNoQuadro()`. Ele cuida de:
  - piscadas espontâneas a cada 2,2–4,2 s;
  - uma piscada escondendo cada troca de expressão;
  - boca por sílaba e vogal (`VISEMAS`);
  - micro-movimento das camadas do rosto.
- Na pose, entram também `acentosFala()` (cabeça nas palavras de ênfase) e `reacaoTroca()` (squash na troca de expressão).

## Corpo e poses
- O braço tem cotovelo e as mãos ficam relaxadas, sem joinha fixo.
- O pack tem 18 poses com mistura entre elas (`poseNoQuadro`).
- A caminhada usa poses-chave (`andar` + `velocidadeAndar`).
- Guia de uso: [`docs/poses.md`](poses.md).

## Voz
| Item | Valor |
|---|---|
| Voz | "Zel - Hero" (`O4zHchxaTYyyLhoM3tNt`) |
| Modelo | `eleven_v4` |
| Tom | `[cheerful]` no início do texto |
| Entrega | 1 take por bloco do roteiro e timestamps de palavra salvos em `src/audio/<id>.palavras.json` |

Constantes no código: `VOZ_LUCIO`, `MODELO_VOZ` e `TOM_LUCIO` em `src/audio/trilhas.ts`. Toda geração precisa de aprovação prévia, porque gasta créditos.

## Visual
- **Formato:** Reels 1080×1920, 30 fps. O formato horizontal continua disponível.
- **Luz:** suave, com hemisférica 1,0, chave 2,4 (em [8, 5,2, 5], cor quente), preenchimento 0,85 e contorno 1,7. Sombra PCF com raio 6 e intensidade 0,7.
- **Reflexos:** mapa em gradiente com intensidade 0,22. Não usar RoomEnvironment/PMREM de cena, porque apaga as sombras.
- **Chão:** usa `meshLambertMaterial`, que não recebe reflexos e mantém a sombra legível.
- **Materiais:** acabamentos em `src/estilo/materiais.ts`: verniz no capacete, tecido no macacão e no uniforme, e borracha na bota e na sola.
- **Cenário:** texturas procedurais de gramado e calçada, low-poly flat nas árvores.
- **Lente:** profundidade de campo no assunto (bokeh 4,6), névoa levemente azulada, N8AO (oclusão de ambiente), bloom leve nas áreas claras, SMAA, tone mapping neutro, vinheta leve e granulação fina de filme determinística (`FILME`).
- **Céu e sol:** gradiente em três faixas, com sol e halo na direção da luz chave. A luz é de fim de tarde (baixa, quente, sombras longas).
- **Câmera:** planos via `usePlanos()`. No Reels, o terço superior fica livre para título e UI.
- **Tipografia:** Nunito 900 (local) e números em pt-BR.

Os tokens ficam em `src/estilo/tema.ts` e `src/estilo/materiais.ts`.

## Cenários base (presets), em validação

Realismo aplicado: paredes com reboco, telhado com telhas em relevo e calhas, caixa d'água e antena, portão de grade, carros, asfalto com remendos e tufos de grama 3D nas bordas. No rural: porteira, pedras, capim alto, gado, torre de caixa d'água e mata de araucária. No escritório: telas com conteúdo (painel, planilha, mapa), canecas, papéis, cabos, quadros e persiana.

Os cenários são montados a partir de peças reutilizáveis (`src/cenario/pecas/`). Cada preset fica em `src/cenario/presets/` e expõe pontos de cena nomeados, para posicionar personagens e câmera sem coordenadas soltas.

| Preset | Componente | Clima | Pontos de cena |
|---|---|---|---|
| Urbano | `<Urbano semente />` | externo | `PONTOS_URBANO`: calcada, pe_do_poste, transformador, portao, frente_casa, rua, outro_lado |
| Rural | `<Rural semente />` | externo | `PONTOS_RURAL`: acostamento, estrada, cerca, casa, galpao |
| Escritório | `<Escritorio />` | interno | `PONTOS_ESCRITORIO`: centro, mesa, monitor, atras_mesa, janela |

- **Urbano:** rua com asfalto, meio-fio e faixa; calçada; casas variadas (cores sorteadas pela semente) com muro, porta, janelas e padrão de entrada com medidor; rede com isoladores, transformador e ramais até as casas; árvores, mobiliário urbano, prédios na névoa e nuvens.
- **Rural:** estradinha de chão batido em terra vermelha do Paraná, com faixa de grama no meio; pasto com cerca; casa de sítio; galpão; rede rural em poste de madeira; araucárias; morros em camadas.
- **Escritório:** a janela lateral é a luz principal e projeta mancha de sol no piso. Tem mesas com monitor, cadeiras, plantas, estante, quadro, luminárias pendentes e piso de madeira.

Para usar um preset: `<Cena3D clima="externo|interno"><Urbano /> ... </Cena3D>`.

Composições de preview para validar cada preset: `Preset-urbano`, `Preset-rural` e `Preset-escritorio`.

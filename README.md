# Copel Animações 3D

Vídeos institucionais da Copel recriados em 3D estilizado. O pipeline usa Blender para os modelos, Three.js/R3F para as cenas, Remotion para a timeline e o render, e ElevenLabs para o áudio.

As regras, os agentes e os comandos estão em [`CLAUDE.md`](CLAUDE.md). A decupagem da referência atual está em [`docs/decupagem_beyond_copel.md`](docs/decupagem_beyond_copel.md).

## Estrutura

```
.claude/agents/   6 agentes: forma, cenario-luz, numeros, rostos, movimentos, camera
scripts/          Blender headless: build_assets, build_lucio, build_mascote, slice_expressions, render_preview
blender/          .blend fonte dos modelos
inputs/           material recebido (kit de expressões, vídeo de referência)
frames/           quadros-chave extraídos da referência
previews/         renders de conferência dos modelos (Cycles)
public/
  models/         GLBs (lucio, poste, transformador, torre, medidor, casa)
  expressions/    50 rostos PNG (decals)
  audio/          falas e SFX (ElevenLabs)
  fonts/          Nunito 900 local
src/
  estilo/tema.ts  tokens: formatos, paleta, luz, lente, DOF, névoa, fonte
  cenas/          Cena3D (moldura obrigatória) e composições
  cenario/        ambiente (céu, luz, névoa) e cenários
  personagens/    Lucio, Modelo genérico
  movimentos/     poses e gestos
  rostos/         expressões e lip flap
  camera/         rig, planos, lente/DOF
  numeros/        formatação pt-BR e contadores
  audio/          trilhas e timestamps de fala
docs/             decupagens e notas
out/              renders (descartável)
```

## Uso

Instalar as dependências:

```bash
npm install
```

Abrir o preview interativo:

```bash
npm run studio
```

Renderizar o demo:

```bash
npx remotion render src/index.ts DemoLucio out/demo_lucio.mp4 --concurrency=3
```

Regerar os modelos (precisa de `pip install bpy`):

```bash
npm run models
```

Composições disponíveis:

- `DemoLucio`: Reels 1080×1920, o formato padrão.
- `DemoLucioHorizontal`: 1920×1080.

## Lúcio

- **Altura:** 1,76 m.
- **Rig por hierarquia:** cada parte gira no seu pivô. A estrutura é `lucio → tronco → cabeca, braco_esq, braco_dir` e `lucio → perna_esq, perna_dir`.
- **Rosto:** a cabeça é lisa, e o rosto é um decal trocável com as 50 expressões do kit (`src/rostos/expressoes.json`).

## Pendências

- Logo COPEL real no capacete (hoje é só o emblema laranja).
- Manual de marca Copel com as cores e a tipografia oficiais. A paleta atual é provisória e está em `src/estilo/tema.ts`.
- Assets das cenas da referência, listados na decupagem.

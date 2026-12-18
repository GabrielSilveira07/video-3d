# Poses e animação corporal do Lúcio

Código: `src/movimentos/pack.ts` (pack de poses) e `src/movimentos/poses.ts` (gestos e caminhada).
Folhas de referência: composições `PackPoses`, `AndarChavesLateral` e `AndarChaves34`. Vídeo de teste: `TesteAnimacoes`.

## Rig

O rig tem 9 partes, e cada uma gira no seu pivô: `raiz`, `tronco`, `cabeca`, `braco_esq`, `braco_dir`, `antebraco_esq`, `antebraco_dir`, `perna_esq` e `perna_dir`.

- **Repouso:** braços relaxados ao lado do corpo, mãos fechadas e arredondadas.
- **Eixos:**
  - Y aponta para cima, e +Z é a frente do personagem.
  - +X é o lado **esquerdo** do Lúcio.
- **Braço:**
  - Rot X negativa leva o braço para a frente.
  - O esquerdo sobe pelo lado com +Z; o direito, com −Z.
- **Antebraço (cotovelo):**
  - Rot X negativa dobra o cotovelo para a frente e para cima.
  - Rot Z inclina o antebraço antes da dobra: no esquerdo, −Z leva para dentro; no direito, +Z.

## Pack de poses (18)

| Grupo | Poses |
|---|---|
| Base | `neutro`, `confiante` (mãos na cintura) |
| Fala | `explicando`, `apontando`, `apontando_cima`, `apresentando`, `acenando` |
| Emoção | `comemorando`, `pensativo`, `duvida`, `surpreso`, `preocupado`, `triste`, `bracos_cruzados` |
| Ação | `segurando_tablet`, `olhando_longe`, `agachado`, `sentado` |

## Como usar numa cena

```tsx
import { poseNoQuadro, type MarcaPose } from "../movimentos/pack";
import { andar, aceno, combinar, parado, acentosFala, reacaoTroca, velocidadeAndar } from "../movimentos/poses";

// 1. Linha do tempo de poses: a partir de `de`, transita para `pose` em `transicao` frames
const marcas: MarcaPose[] = [
  { de: 0, pose: "neutro" },
  { de: 30, pose: "explicando", transicao: 14 },
  { de: 90, pose: "apontando", transicao: 12, molejo: true }, // molejo: passa do ponto e acomoda
  { de: 150, pose: "comemorando", transicao: 10, molejo: true },
];

// 2. Pose final = base da linha do tempo + movimentos por cima
const pose = combinar(
  poseNoQuadro(frame, marcas), // base
  parado(frame, fps),          // respiração: SEMPRE
  aceno(frame, { inicio: 200, duracao: 50, lado: "dir", fps }),
  acentosFala(frame, enfases),  // cabeça nas palavras de ênfase
  reacaoTroca(frame, quadrosDesdeTroca(frame, marcasRosto)),
);

<Lucio pose={pose} rosto={rosto} posicao={pos} />;
```

### Regras
- **Transições:**
  - Use 10–16 frames entre poses. Abaixo de 8, o movimento fica robótico.
  - Use `molejo` em gestos enérgicos (apontar, comemorar). Não use em poses calmas.
  - A transição parte de onde o corpo está, mesmo que a anterior não tenha terminado.
- **Duração:** segure cada pose pelo menos 20 frames antes de trocar, para o público conseguir ler.
- **Respiração:** `parado()` entra sempre, para o personagem nunca congelar.
- **Expressão:** combine a pose com o rosto (`rostoNoQuadro`). Por exemplo, `pensativo` com o rosto "pensativo" e `comemorando` com "rindo".

## Caminhada

A caminhada usa 4 poses-chave por passo, espelhadas no passo seguinte:
1. **Contato:** passada aberta.
2. **Recuo:** o corpo desce.
3. **Passagem:** a perna livre passa encolhida.
4. **Elevação:** o corpo sobe no impulso.

```tsx
const pps = 2; // passos por segundo (1,6 calmo · 2 normal · 2,6 apressado)
const t = Math.min(Math.max(frame - inicio, 0), duracao) / fps;
const x = xInicial + velocidadeAndar(pps) * t; // deslocamento casado com a passada (pé não patina)
const pose = combinar(
  poseNoQuadro(frame, marcas),
  parado(frame, fps),
  andar(frame, { inicio, duracao, passosPorSegundo: pps, animo: 1 }), // animo 0,6 cansado · 1,3 empolgado
  { raiz: { rot: [0, Math.PI / 2, 0] } }, // virar para a direção da caminhada
);
```

- O deslocamento fica com a cena. Use sempre `velocidadeAndar(pps)` para os pés não deslizarem.
- O começo e o fim da caminhada já têm entrada e saída suaves de 8 frames.

## Gestos prontos (`poses.ts`)
- `aceno`: braço sobe com o antebraço balançando.
- `pulo`: antecipação, voo e aterrissagem com squash e stretch.
- `concorda`: sim com a cabeça.
- `virar`: gira o corpo todo.
- `andar`: a caminhada descrita acima.

## Criar uma pose nova
1. Adicione a pose em `POSES` (`pack.ts`), usando só as partes que mudam.
2. Confira na folha: `npx remotion render src/index.ts PackPoses out/pack --sequence --image-format=png`.
3. Gesto com movimento contínuo vira função em `poses.ts`, sempre como função pura do frame.

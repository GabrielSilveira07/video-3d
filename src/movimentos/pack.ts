/**
 * PACK DE POSES do Lúcio: poses-chave nomeadas (como o kit de expressões) + mistura entre elas.
 * Cada pose é uma Pose estática (offset sobre o repouso do GLB). Na cena, uma linha do tempo de
 * marcas faz a transição suave de uma pose para a outra (poseNoQuadro); por cima entram os
 * movimentos aditivos (parado, acentosFala, aceno...) com combinar().
 *
 * Eixos: braço esq sobe pelo lado com +Z (dir com -Z); rot X negativa leva o braço para a frente;
 * antebraço (cotovelo): rot X negativa dobra para a frente/cima; rot Z inclina para dentro/fora
 * (esq: -Z para dentro; dir: +Z para dentro) antes da dobra.
 */
import { Easing, interpolate } from "remotion";
import { PARTES, type Pose, type Transformacao, type Vec3 } from "./poses";

export const POSES = {
  neutro: {},
  confiante: { // mãos na cintura
    tronco: { rot: [-0.05, 0, 0] }, cabeca: { rot: [-0.08, 0, 0] },
    braco_esq: { rot: [0.25, 0.3, 0.75] }, braco_dir: { rot: [0.25, -0.3, -0.75] },
    antebraco_esq: { rot: [-1.2, 0, -1.2] }, antebraco_dir: { rot: [-1.2, 0, 1.2] },
    perna_esq: { rot: [0, 0, 0.08] }, perna_dir: { rot: [0, 0, -0.08] },
  },
  explicando: { // antebraços à frente, mãos abertas para a câmera
    tronco: { rot: [0.04, 0, 0] }, cabeca: { rot: [0.04, 0, 0.06] },
    braco_esq: { rot: [-0.2, 0, 0.3] }, braco_dir: { rot: [-0.2, 0, -0.3] },
    antebraco_esq: { rot: [-1.2, 0, 0.25] }, antebraco_dir: { rot: [-1.2, 0, -0.25] },
  },
  apontando: { // braço direito estendido para o lado/frente
    tronco: { rot: [0, -0.2, 0] }, cabeca: { rot: [0, -0.4, -0.04] },
    braco_dir: { rot: [-0.5, 0, -1.35] }, antebraco_dir: { rot: [-0.1, 0, 0] },
    antebraco_esq: { rot: [-0.3, 0, 0] },
  },
  apontando_cima: {
    cabeca: { rot: [-0.3, -0.15, 0] },
    braco_dir: { rot: [-0.3, 0, -2.75] }, antebraco_dir: { rot: [-0.1, 0, 0] },
    antebraco_esq: { rot: [-0.3, 0, 0] },
  },
  apresentando: { // braço esquerdo abre para o lado, palma para cima
    tronco: { rot: [0, 0.2, 0] }, cabeca: { rot: [0, 0.35, 0.08] },
    braco_esq: { rot: [-0.35, 0, 0.9] }, antebraco_esq: { rot: [-0.7, 0, 0.2] },
    antebraco_dir: { rot: [-0.3, 0, 0] },
  },
  acenando: {
    cabeca: { rot: [0, 0, 0.1] },
    braco_dir: { rot: [-0.25, 0, -1.35] }, antebraco_dir: { rot: [0, 0, -1.3] },
    antebraco_esq: { rot: [-0.2, 0, 0] },
  },
  comemorando: {
    tronco: { rot: [-0.08, 0, 0] }, cabeca: { rot: [-0.18, 0, 0] },
    braco_esq: { rot: [-0.2, 0, 2.6] }, braco_dir: { rot: [-0.2, 0, -2.6] },
    antebraco_esq: { rot: [-0.3, 0, 0] }, antebraco_dir: { rot: [-0.3, 0, 0] },
    perna_esq: { rot: [0, 0, 0.12] }, perna_dir: { rot: [0, 0, -0.12] },
  },
  pensativo: { // mão no queixo, outro braço cruzado sob o cotovelo
    cabeca: { rot: [-0.1, 0.15, 0.12] },
    braco_dir: { rot: [-0.35, 0, -0.15] }, antebraco_dir: { rot: [-2.3, 0, 0.55] },
    braco_esq: { rot: [-0.15, 0, 0.05] }, antebraco_esq: { rot: [-1.5, 0, -0.9] },
  },
  duvida: { // ombros encolhidos, palmas para cima
    cabeca: { rot: [0, 0, 0.18] }, tronco: { rot: [0, 0, 0.04] },
    braco_esq: { rot: [0, 0, 0.35] }, braco_dir: { rot: [0, 0, -0.35] },
    antebraco_esq: { rot: [-1.3, 0, 0.6] }, antebraco_dir: { rot: [-1.3, 0, -0.6] },
  },
  surpreso: { // mãos sobem perto do rosto
    raiz: { escala: [0.97, 1.05, 0.97] }, tronco: { rot: [-0.1, 0, 0] }, cabeca: { rot: [-0.12, 0, 0] },
    braco_esq: { rot: [-0.3, 0, 0.5] }, braco_dir: { rot: [-0.3, 0, -0.5] },
    antebraco_esq: { rot: [-2.1, 0, -0.3] }, antebraco_dir: { rot: [-2.1, 0, 0.3] },
  },
  preocupado: { // mãos juntas no peito
    tronco: { rot: [0.1, 0, 0] }, cabeca: { rot: [0.12, 0, -0.1] },
    braco_esq: { rot: [-0.3, 0, 0.1] }, braco_dir: { rot: [-0.3, 0, -0.1] },
    antebraco_esq: { rot: [-1.6, 0, -0.75] }, antebraco_dir: { rot: [-1.6, 0, 0.75] },
  },
  triste: {
    tronco: { rot: [0.14, 0, 0] }, cabeca: { rot: [0.38, 0, 0] },
    braco_esq: { rot: [0.15, 0, -0.04] }, braco_dir: { rot: [0.15, 0, 0.04] },
  },
  bracos_cruzados: {
    tronco: { rot: [-0.04, 0, 0] }, cabeca: { rot: [-0.06, 0, 0.05] },
    braco_esq: { rot: [-0.25, 0, 0.15] }, braco_dir: { rot: [-0.3, 0, -0.15] },
    antebraco_esq: { rot: [-1.55, 0, -1.15] }, antebraco_dir: { rot: [-1.45, 0, 1.15] },
  },
  segurando_tablet: {
    cabeca: { rot: [0.32, 0, 0] }, tronco: { rot: [0.05, 0, 0] },
    braco_esq: { rot: [-0.15, 0, 0.1] }, braco_dir: { rot: [-0.15, 0, -0.1] },
    antebraco_esq: { rot: [-1.25, 0, -0.45] }, antebraco_dir: { rot: [-1.25, 0, 0.45] },
  },
  olhando_longe: { // mão na testa fazendo aba
    cabeca: { rot: [-0.2, -0.2, 0] }, tronco: { rot: [-0.04, -0.1, 0] },
    braco_dir: { rot: [-0.9, 0, -0.55] }, antebraco_dir: { rot: [-1.9, 0, 0.5] },
    antebraco_esq: { rot: [-0.2, 0, 0] },
  },
  agachado: {
    raiz: { pos: [0, -0.16, 0] }, tronco: { rot: [0.3, 0, 0] }, cabeca: { rot: [-0.25, 0, 0] },
    perna_esq: { rot: [-0.7, 0, 0.1] }, perna_dir: { rot: [-0.7, 0, -0.1] },
    braco_esq: { rot: [-0.6, 0, 0.1] }, braco_dir: { rot: [-0.6, 0, -0.1] },
    antebraco_esq: { rot: [-0.6, 0, 0] }, antebraco_dir: { rot: [-0.6, 0, 0] },
  },
  sentado: {
    raiz: { pos: [0, -0.32, 0] },
    perna_esq: { rot: [-1.45, 0, 0.05] }, perna_dir: { rot: [-1.45, 0, -0.05] },
    braco_esq: { rot: [-0.2, 0, 0.1] }, braco_dir: { rot: [-0.2, 0, -0.1] },
    antebraco_esq: { rot: [-1.0, 0, 0] }, antebraco_dir: { rot: [-1.0, 0, 0] },
  },
} satisfies Record<string, Pose>;

export type NomePose = keyof typeof POSES;
export const NOMES_POSES = Object.keys(POSES) as NomePose[];

const lerp3 = (a: Vec3 | undefined, b: Vec3 | undefined, t: number, base: number): Vec3 | undefined => {
  if (!a && !b) return undefined;
  const A = a ?? [base, base, base];
  const B = b ?? [base, base, base];
  return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
};

/** Mistura duas poses (t: 0 = a, 1 = b). Partes ausentes valem o repouso. */
export const misturarPoses = (a: Pose, b: Pose, t: number): Pose => {
  const out: Pose = {};
  for (const p of PARTES) {
    const x: Transformacao | undefined = a[p];
    const y: Transformacao | undefined = b[p];
    if (!x && !y) continue;
    out[p] = { rot: lerp3(x?.rot, y?.rot, t, 0), pos: lerp3(x?.pos, y?.pos, t, 0), escala: lerp3(x?.escala, y?.escala, t, 1) };
  }
  return out;
};

/** Marca na linha do tempo de poses: a partir de `de`, transita para `pose` em `transicao` frames. */
export type MarcaPose = { de: number; pose: NomePose; transicao?: number; molejo?: boolean };

/**
 * Pose base no frame: transição suave entre as marcas (ease in-out; com `molejo` passa um pouco do
 * ponto e acomoda, dando vida). Determinística.
 */
export const poseNoQuadro = (frame: number, marcas: MarcaPose[], padrao: NomePose = "neutro"): Pose => {
  const lista = [...marcas].sort((a, b) => a.de - b.de);
  let anterior: Pose = POSES[padrao];
  let atual: Pose = POSES[padrao];
  let t = 1;
  for (const m of lista) {
    if (frame < m.de) break;
    anterior = misturarPoses(anterior, atual, t); // de onde a transição anterior estava
    atual = POSES[m.pose];
    const dur = m.transicao ?? 12;
    const easing = m.molejo ? Easing.out(Easing.back(1.6)) : Easing.inOut(Easing.cubic);
    t = interpolate(frame, [m.de, m.de + dur], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  return misturarPoses(anterior, atual, t);
};

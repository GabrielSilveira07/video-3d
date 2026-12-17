/**
 * Animação procedural das partes articuladas do personagem (sem rig).
 * Toda ação é função pura do frame → determinística (Remotion renderiza frames fora de ordem).
 * Eixos (Three.js): X lateral (+X = esquerda do personagem), Y cima, Z frente (personagem olha para +Z).
 * Rotação em radianos, relativa à pose de repouso do GLB. Poses se somam com combinar().
 */
import { Easing, interpolate } from "remotion";

export type Vec3 = [number, number, number];
export const PARTES = ["raiz", "tronco", "cabeca", "braco_esq", "braco_dir", "perna_esq", "perna_dir"] as const;
export type Parte = (typeof PARTES)[number];
export type Transformacao = { rot?: Vec3; pos?: Vec3; escala?: Vec3 };
export type Pose = Partial<Record<Parte, Transformacao>>;
export type Lado = "esq" | "dir";

const suave = Easing.inOut(Easing.cubic);

/** 0→1 entre [inicio, inicio+duracao], com easing. */
export const progresso = (frame: number, inicio: number, duracao: number, easing = suave) =>
  interpolate(frame, [inicio, inicio + duracao], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** 0→1→0: entra em `entrada` frames, segura, sai em `saida` frames. Para ações com começo e fim. */
export const envelope = (frame: number, inicio: number, duracao: number, entrada = 8, saida = 8) =>
  Math.min(progresso(frame, inicio, entrada), 1 - progresso(frame, inicio + duracao - saida, saida));

const soma = (a?: Vec3, b?: Vec3): Vec3 | undefined =>
  a && b ? [a[0] + b[0], a[1] + b[1], a[2] + b[2]] : (a ?? b);
const produto = (a?: Vec3, b?: Vec3): Vec3 | undefined =>
  a && b ? [a[0] * b[0], a[1] * b[1], a[2] * b[2]] : (a ?? b);

/** Soma rotações e posições, multiplica escalas. */
export const combinar = (...poses: Pose[]): Pose => {
  const saida: Pose = {};
  for (const pose of poses) {
    for (const parte of PARTES) {
      const t = pose[parte];
      if (!t) continue;
      const atual = saida[parte] ?? {};
      saida[parte] = { rot: soma(atual.rot, t.rot), pos: soma(atual.pos, t.pos), escala: produto(atual.escala, t.escala) };
    }
  }
  return saida;
};

const sinal = (lado: Lado) => (lado === "esq" ? 1 : -1);

/** Respiração + leve balanço: base de toda pose parada (personagem nunca fica congelado). */
export const parado = (frame: number, fps = 30): Pose => {
  const t = (frame / fps) * Math.PI * 2;
  return {
    tronco: { escala: [1, 1 + 0.012 * Math.sin(t * 0.45), 1], rot: [0, 0, 0.015 * Math.sin(t * 0.22)] },
    cabeca: { rot: [0.025 * Math.sin(t * 0.45 + 0.6), 0.04 * Math.sin(t * 0.17), 0.02 * Math.sin(t * 0.22 + 1)] },
    braco_esq: { rot: [0, 0, 0.03 * Math.sin(t * 0.45)] },
    braco_dir: { rot: [0, 0, -0.03 * Math.sin(t * 0.45)] },
  };
};

/** Aceno: braço sobe para o lado e balança; cabeça inclina para o mesmo lado. */
export const aceno = (frame: number, o: { inicio: number; duracao: number; lado?: Lado; fps?: number }): Pose => {
  const lado = o.lado ?? "dir";
  const s = sinal(lado);
  const e = envelope(frame, o.inicio, o.duracao, 10, 10);
  const balanca = Math.sin(((frame - o.inicio) / (o.fps ?? 30)) * Math.PI * 2 * 2.2) * 0.35;
  return {
    [`braco_${lado}`]: { rot: [-0.3 * e, 0, s * e * (2.0 + balanca)] },
    cabeca: { rot: [0, 0, -s * 0.12 * e] },
    tronco: { rot: [0, 0, -s * 0.04 * e] },
  };
};

/** Pulo com antecipação (agacha), voo em parábola e aterrissagem com squash & stretch. */
export const pulo = (frame: number, o: { inicio: number; altura?: number; duracao?: number }): Pose => {
  const altura = o.altura ?? 0.35;
  const dur = o.duracao ?? 22;
  const ant = 6; // antecipação
  const f = frame - o.inicio;
  if (f < 0 || f > dur + ant + 6) return {};
  if (f < ant) {
    const k = Math.sin((f / ant) * Math.PI * 0.5);
    return { raiz: { escala: [1 + 0.08 * k, 1 - 0.1 * k, 1 + 0.08 * k] }, braco_esq: { rot: [0.3 * k, 0, 0] }, braco_dir: { rot: [0.3 * k, 0, 0] } };
  }
  if (f < ant + dur) {
    const t = (f - ant) / dur;
    const y = 4 * altura * t * (1 - t);
    const estica = 1 + 0.1 * Math.sin(t * Math.PI) * (t < 0.5 ? 1 : 0.4);
    return {
      raiz: { pos: [0, y, 0], escala: [1 / Math.sqrt(estica), estica, 1 / Math.sqrt(estica)] },
      braco_esq: { rot: [0, 0, 0.5 * Math.sin(t * Math.PI)] },
      braco_dir: { rot: [0, 0, -0.5 * Math.sin(t * Math.PI)] },
      perna_esq: { rot: [0.25 * Math.sin(t * Math.PI), 0, 0] },
      perna_dir: { rot: [-0.15 * Math.sin(t * Math.PI), 0, 0] },
    };
  }
  const k = 1 - (f - ant - dur) / 6; // aterrissagem
  return { raiz: { escala: [1 + 0.09 * k, 1 - 0.11 * k, 1 + 0.09 * k] } };
};

/** Concordar com a cabeça (sim). */
export const concorda = (frame: number, o: { inicio: number; vezes?: number; fps?: number }): Pose => {
  const dur = (o.vezes ?? 2) * 10;
  const e = envelope(frame, o.inicio, dur, 3, 3);
  const t = ((frame - o.inicio) / 10) * Math.PI * 2;
  return { cabeca: { rot: [0.18 * e * Math.max(0, Math.sin(t)), 0, 0] } };
};

/** Ciclo de caminhada no lugar (o deslocamento fica com a cena). passos por segundo ~2. */
export const andar = (frame: number, o: { inicio: number; duracao: number; passosPorSegundo?: number; fps?: number }): Pose => {
  const e = envelope(frame, o.inicio, o.duracao, 6, 6);
  const t = ((frame - o.inicio) / (o.fps ?? 30)) * Math.PI * (o.passosPorSegundo ?? 2);
  const s = Math.sin(t);
  return {
    raiz: { pos: [0, 0.04 * e * Math.abs(Math.cos(t)), 0] },
    perna_esq: { rot: [0.5 * s * e, 0, 0] },
    perna_dir: { rot: [-0.5 * s * e, 0, 0] },
    braco_esq: { rot: [-0.35 * s * e, 0, 0] },
    braco_dir: { rot: [0.35 * s * e, 0, 0] },
    tronco: { rot: [0.05 * e, 0.06 * s * e, 0] },
  };
};

/** Gira o corpo todo de um ângulo para outro (radianos, eixo Y). */
export const virar = (frame: number, o: { inicio: number; duracao: number; de: number; para: number }): Pose => ({
  raiz: { rot: [0, interpolate(progresso(frame, o.inicio, o.duracao), [0, 1], [o.de, o.para]), 0] },
});

/** Reação de cabeça na troca de expressão: squash & stretch curto e amortecido (~10 frames). */
export const reacaoTroca = (frame: number, desdeTroca: number): Pose => {
  if (!(desdeTroca >= 0 && desdeTroca < 12)) return {};
  const s = 0.07 * Math.sin((desdeTroca / 12) * Math.PI * 2) * Math.exp(-desdeTroca / 5);
  return { cabeca: { escala: [1 + s, 1 - s, 1 + s] } };
};

/** Acentos de cabeça na fala: aceno curto + inclinação alternada no início de cada palavra enfática. */
export const acentosFala = (frame: number, inicios: number[]): Pose => {
  let x = 0;
  let z = 0;
  inicios.forEach((q, i) => {
    const e = envelope(frame, q - 2, 14, 4, 9);
    x += 0.07 * e;
    z += (i % 2 === 0 ? 1 : -1) * 0.05 * e;
  });
  return { cabeca: { rot: [x, 0, z] } };
};

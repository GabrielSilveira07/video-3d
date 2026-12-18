/**
 * Animação procedural das partes articuladas do personagem (sem rig).
 * Toda ação é função pura do frame → determinística (Remotion renderiza frames fora de ordem).
 * Eixos (Three.js): X lateral (+X = esquerda do personagem), Y cima, Z frente (personagem olha para +Z).
 * Repouso: braços relaxados ao lado do corpo. Braço: rot X negativa = para a frente; esq sobe pelo lado
 * com +Z (dir com -Z). Antebraço (pivô no cotovelo): rot X negativa dobra o cotovelo para a frente/cima.
 * Rotação em radianos, relativa à pose de repouso do GLB. Poses se somam com combinar().
 */
import { Easing, interpolate } from "remotion";

export type Vec3 = [number, number, number];
export const PARTES = ["raiz", "tronco", "cabeca", "braco_esq", "braco_dir", "antebraco_esq", "antebraco_dir", "perna_esq", "perna_dir"] as const;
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
    antebraco_esq: { rot: [-0.12 - 0.03 * Math.sin(t * 0.45 + 0.5), 0, 0] },
    antebraco_dir: { rot: [-0.12 - 0.03 * Math.sin(t * 0.45 + 0.5), 0, 0] },
  };
};

/** Aceno: braço sobe para o lado e balança; cabeça inclina para o mesmo lado. */
export const aceno = (frame: number, o: { inicio: number; duracao: number; lado?: Lado; fps?: number }): Pose => {
  const lado = o.lado ?? "dir";
  const s = sinal(lado);
  const e = envelope(frame, o.inicio, o.duracao, 10, 10);
  const balanca = Math.sin(((frame - o.inicio) / (o.fps ?? 30)) * Math.PI * 2 * 2.2) * 0.35;
  return {
    [`braco_${lado}`]: { rot: [-0.25 * e, 0, s * e * 1.35] },
    [`antebraco_${lado}`]: { rot: [0, 0, s * e * (1.3 + balanca * 0.9)] },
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
    return { raiz: { escala: [1 + 0.08 * k, 1 - 0.1 * k, 1 + 0.08 * k] }, braco_esq: { rot: [0.45 * k, 0, 0] }, braco_dir: { rot: [0.45 * k, 0, 0] } };
  }
  if (f < ant + dur) {
    const t = (f - ant) / dur;
    const y = 4 * altura * t * (1 - t);
    const estica = 1 + 0.1 * Math.sin(t * Math.PI) * (t < 0.5 ? 1 : 0.4);
    return {
      raiz: { pos: [0, y, 0], escala: [1 / Math.sqrt(estica), estica, 1 / Math.sqrt(estica)] },
      braco_esq: { rot: [-0.3 * Math.sin(t * Math.PI), 0, 0.9 * Math.sin(t * Math.PI)] },
      braco_dir: { rot: [-0.3 * Math.sin(t * Math.PI), 0, -0.9 * Math.sin(t * Math.PI)] },
      antebraco_esq: { rot: [-0.9 * Math.sin(t * Math.PI), 0, 0] },
      antebraco_dir: { rot: [-0.9 * Math.sin(t * Math.PI), 0, 0] },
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

/**
 * CICLO DE CAMINHADA por poses-chave (padrão de animação): cada passo tem 4 chaves:
 *   contato → recuo (corpo desce, absorve) → passagem (perna livre passa encolhida) → elevação (corpo sobe, impulso)
 * e o passo seguinte é o espelho. Entre chaves, interpolação suave. A perna "dobra" encurtando
 * (escala Y), já que o modelo não tem joelho. Inclui balanço de braços oposto às pernas, torção do
 * tronco, transferência de peso lateral, inclinação para a frente e cabeça estabilizada.
 * O deslocamento fica com a cena: use `velocidadeAndar` para os pés não "patinarem".
 */
type ChaveMeioPasso = {
  frente: number; tras: number; // rot X das pernas (negativo = para a frente)
  encolheFrente: number; encolheTras: number; // escala Y das pernas
  y: number; // altura do corpo
  braco: number; // balanço dos braços (amplitude relativa)
};
// t = 0, 0.25, 0.5, 0.75 dentro de um passo; "frente" = perna que vai à frente neste passo
const CHAVES_PASSO: ChaveMeioPasso[] = [
  { frente: -0.55, tras: 0.5, encolheFrente: 1, encolheTras: 1, y: -0.01, braco: 1 }, // contato
  { frente: -0.3, tras: 0.62, encolheFrente: 0.96, encolheTras: 0.88, y: -0.05, braco: 0.7 }, // recuo
  { frente: 0.02, tras: 0.0, encolheFrente: 1, encolheTras: 0.8, y: 0.0, braco: 0 }, // passagem
  { frente: 0.3, tras: -0.38, encolheFrente: 1, encolheTras: 0.94, y: 0.04, braco: -0.6 }, // elevação
];
// na passagem a perna de trás vira a que avança; reorganiza por perna (A = começa na frente)
const chavePerna = (k: ChaveMeioPasso) => ({ a: k.frente, b: k.tras, ea: k.encolheFrente, eb: k.encolheTras });

const suaveEntre = (a: number, b: number, t: number) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * t));

/** Metros por segundo para os pés não deslizarem (perna ~0,4 m). */
export const velocidadeAndar = (passosPorSegundo = 2) => passosPorSegundo * 0.42;

export const andar = (frame: number, o: { inicio: number; duracao: number; passosPorSegundo?: number; fps?: number; animo?: number }): Pose => {
  const fps = o.fps ?? 30;
  const pps = o.passosPorSegundo ?? 2;
  const animo = o.animo ?? 1; // 0,6 = cansado / 1,3 = empolgado
  const e = envelope(frame, o.inicio, o.duracao, 8, 8);
  if (e <= 0) return {};
  const passos = ((frame - o.inicio) / fps) * pps;
  const n = Math.floor(passos);
  const t = passos - n; // 0..1 dentro do passo
  const i = Math.floor(t * 4);
  const u = t * 4 - i;
  const k0 = chavePerna(CHAVES_PASSO[i]);
  const k1 = i < 3 ? chavePerna(CHAVES_PASSO[i + 1]) : { a: CHAVES_PASSO[0].tras, b: CHAVES_PASSO[0].frente, ea: 1, eb: 1 }; // próximo contato espelhado
  const y = suaveEntre(CHAVES_PASSO[i].y, CHAVES_PASSO[(i + 1) % 4].y, u);
  const pa = suaveEntre(k0.a, k1.a, u);
  const pb = suaveEntre(k0.b, k1.b, u);
  const ea = suaveEntre(k0.ea, k1.ea, u);
  const eb = suaveEntre(k0.eb, k1.eb, u);
  const par = n % 2 === 0; // passo par: perna esquerda à frente
  const esq = par ? pa : pb;
  const dir = par ? pb : pa;
  const eEsq = par ? ea : eb;
  const eDir = par ? eb : ea;
  const fase = (passos * Math.PI); // 1 passo = meio ciclo
  const balanco = Math.sin(fase - Math.PI / 2 + Math.PI * 0) ; // -1..1, braço oposto à perna
  const peso = Math.cos(fase) * (par ? 1 : 1); // transferência lateral de peso
  const k = e * animo;
  return {
    raiz: { pos: [0.018 * peso * e, y * k, 0] },
    tronco: { rot: [0.07 * k, 0.09 * balanco * k * (par ? 1 : 1), -0.025 * peso * e], escala: [1, 1 + 0.25 * y * k, 1] },
    cabeca: { rot: [-0.04 * k - y * 0.6 * k, -0.06 * balanco * k, 0.02 * peso * e] }, // estabiliza
    perna_esq: { rot: [esq * k, 0, 0.015], escala: [1, 1 - (1 - eEsq) * e, 1] },
    perna_dir: { rot: [dir * k, 0, -0.015], escala: [1, 1 - (1 - eDir) * e, 1] },
    braco_esq: { rot: [-0.45 * Math.sin(fase - Math.PI / 2) * k, 0, 0.08 * e] },
    braco_dir: { rot: [0.45 * Math.sin(fase - Math.PI / 2) * k, 0, -0.08 * e] },
    // cotovelo dobra mais quando o braço vai à frente
    antebraco_esq: { rot: [(-0.35 - 0.3 * Math.max(0, Math.sin(fase - Math.PI / 2))) * k, 0, 0] },
    antebraco_dir: { rot: [(-0.35 - 0.3 * Math.max(0, -Math.sin(fase - Math.PI / 2))) * k, 0, 0] },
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

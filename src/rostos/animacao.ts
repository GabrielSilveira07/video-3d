/**
 * Estado completo do rosto num frame: olhos (expressão base + piscadas), boca (fala ou base) e
 * micro-movimento das duas camadas do decal. Tudo determinístico (função do frame).
 *
 * Camada = deslocamento/escala em unidades de UV do decal (1 = largura do rosto; y positivo = para baixo).
 */
import { envelope } from "../movimentos/poses";
import type { Fala } from "../audio/trilhas";
import { aleatorio } from "../cenario/aleatorio";
import {
  PISCADA, SEM_PISCADA, expressaoNoQuadro, quadrosAteTroca, quadrosDesdeTroca, type Humor, type MarcaExpressao,
} from "./expressoes";
import { bocaNoQuadro, palavrasEnfase } from "./fala";

export type Camada = { x: number; y: number; sx: number; sy: number };
export type EstadoRosto = { olhos: string; boca: string; cima: Camada; baixo: Camada };
export const CAMADA_NEUTRA: Camada = { x: 0, y: 0, sx: 1, sy: 1 };

/** Frames do ciclo de piscada: 0 meia, 1-2 fechado, 3 meia. */
const olhoDaPiscada = (q: number): string | null =>
  q === 0 || q === 3 ? PISCADA.meio : q === 1 || q === 2 ? PISCADA.fechado : null;

/** Piscadas espontâneas a cada 2,2–4,2 s (sequência fixa por semente). */
const quadroNaPiscada = (frame: number, fps: number, semente: number): number => {
  let t = Math.round(fps * (0.8 + aleatorio(semente) * 1.5));
  for (let n = 1; t <= frame; n++) {
    if (frame - t < 4) return frame - t;
    t += Math.round(fps * (2.2 + aleatorio(semente + n * 7.13) * 2));
  }
  return -1;
};

export const rostoNoQuadro = (
  frame: number,
  fps: number,
  o: {
    marcas: MarcaExpressao[];
    padrao?: string;
    fala?: { fala: Fala; inicio: number; humor?: Humor };
    semente?: number;
  },
): EstadoRosto => {
  const tempo = frame / fps;
  const base = expressaoNoQuadro(frame, o.marcas, o.padrao);

  // --- Olhos: troca de expressão escondida por uma piscada (fecha 2 frames antes, abre 2 depois)
  let olhos = base;
  const ate = quadrosAteTroca(frame, o.marcas);
  const desde = quadrosDesdeTroca(frame, o.marcas);
  const naTroca = ate <= 2 ? 2 - ate : desde <= 1 ? 2 + desde : -1; // 0..3 no ciclo
  const espontanea = SEM_PISCADA.has(base) ? -1 : quadroNaPiscada(frame, fps, o.semente ?? 1);
  const ciclo = naTroca >= 0 ? naTroca : espontanea;
  if (ciclo >= 0) olhos = olhoDaPiscada(ciclo) ?? base;

  // --- Boca: fala tem prioridade; fora dela, a própria expressão base
  const falando = o.fala ? bocaNoQuadro(frame, o.fala.fala, o.fala.inicio, fps, { humor: o.fala.humor }) : null;
  const boca = falando?.boca ?? base;

  // --- Micro-movimento
  let enfase = 0;
  if (o.fala) {
    for (const p of palavrasEnfase(o.fala.fala)) {
      enfase = Math.max(enfase, envelope(frame, o.fala.inicio + Math.round(p.inicio * fps) - 2, 16, 3, 9));
    }
  }
  const respiro = Math.sin(tempo * 2 * Math.PI * 0.35);
  const cima: Camada = {
    x: 0.004 * Math.sin(tempo * 2 * Math.PI * 0.13),
    y: 0.003 * respiro - 0.014 * enfase, // sobe nas palavras de ênfase
    sx: 1 + 0.012 * enfase,
    sy: 1 + 0.02 * enfase,
  };
  const abre = falando?.abertura ?? 0;
  const baixo: Camada = {
    x: 0.002 * Math.sin(tempo * 2 * Math.PI * 0.21),
    y: 0.002 * respiro + 0.006 * abre,
    sx: 1 - 0.05 * abre + 0.015 * Math.sin(tempo * 2 * Math.PI * 0.4),
    sy: 1 + 0.12 * abre,
  };
  return { olhos, boca, cima, baixo };
};

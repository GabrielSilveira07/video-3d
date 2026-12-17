/**
 * Sincronia de fala (lip flap) pelos timestamps de palavra do ElevenLabs. Retorna só a BOCA
 * (o Lucio compõe olhos da expressão base + boca daqui), então a fala não mexe nos olhos.
 * - Palavra curta: boca aberta a palavra inteira.
 * - Palavra longa: alterna aberta/fechada em blocos de `silaba` frames (≈ sílabas), começando aberta.
 * - Pausa entre palavras: fechada; pausas menores que `colar` frames são ignoradas (evita tremido).
 * - Fora da fala: null (a boca segue a expressão base).
 * Função pura do frame: determinística e sem decodificar áudio no render.
 */
import type { Fala } from "../audio/trilhas";
import { BOCAS, type Humor } from "./expressoes";

export const bocaNoQuadro = (
  frame: number,
  fala: Fala,
  inicioFala: number,
  fps: number,
  o: { humor?: Humor; silaba?: number; colar?: number } = {},
): string | null => {
  const boca = BOCAS[o.humor ?? "feliz"];
  const silaba = o.silaba ?? 5;
  const colar = (o.colar ?? 3) / fps;
  const palavras = fala.palavras.filter((p) => !p.texto.startsWith("[")); // ignora tags de direção
  if (palavras.length === 0) return null;
  const t = (frame - inicioFala) / fps;
  if (t < palavras[0].inicio - 0.03 || t > palavras[palavras.length - 1].fim + 0.06) return null;

  const i = palavras.findIndex((p, k) => {
    const prox = palavras[k + 1];
    const fim = prox && prox.inicio - p.fim < colar ? prox.inicio : p.fim; // cola pausas curtas
    return t >= p.inicio - 0.03 && t < fim;
  });
  if (i < 0) return boca.fechada;
  const dentro = frame - inicioFala - Math.round(palavras[i].inicio * fps);
  const duracao = (palavras[i].fim - palavras[i].inicio) * fps;
  if (duracao < silaba * 2) return boca.aberta;
  return Math.floor(dentro / silaba) % 2 === 0 ? boca.aberta : boca.fechada;
};

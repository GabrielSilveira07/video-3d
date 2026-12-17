/**
 * Sincronia de fala (lip flap) pelos timestamps de palavra do ElevenLabs.
 * Dentro de uma palavra: boca alterna aberta/fechada a cada `cadencia` frames (sílabas).
 * Entre palavras: boca fechada. Fora da fala: retorna null (a linha do tempo de expressões decide).
 * Função pura do frame: determinística e sem decodificar áudio no render.
 */
import type { Fala } from "../audio/trilhas";
import { BOCAS, type Humor } from "./expressoes";

export const bocaNoQuadro = (
  frame: number,
  fala: Fala,
  inicioFala: number,
  fps: number,
  o: { humor?: Humor; cadencia?: number } = {},
): string | null => {
  const boca = BOCAS[o.humor ?? "feliz"];
  const palavras = fala.palavras.filter((p) => !p.texto.startsWith("[")); // ignora tags de direção
  if (palavras.length === 0) return null;
  const t = (frame - inicioFala) / fps;
  if (t < palavras[0].inicio - 0.05 || t > palavras[palavras.length - 1].fim + 0.1) return null;
  const atual = palavras.find((p) => t >= p.inicio && t <= p.fim);
  if (!atual) return boca.fechada;
  const cadencia = o.cadencia ?? 3;
  const dentro = frame - inicioFala - Math.round(atual.inicio * fps);
  return Math.floor(dentro / cadencia) % 2 === 0 ? boca.aberta : boca.fechada;
};

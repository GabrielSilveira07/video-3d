/**
 * Fala (lip sync) a partir dos timestamps de palavra do ElevenLabs. Função pura do frame.
 * Cada palavra é dividida nas suas sílabas (grupos de vogais); cada sílaba ganha a boca da vogal
 * (visema do humor). Consoante M/B/P fecha a boca no início da sílaba. Pausas: boca fechada.
 * Retorna só a BOCA e a "abertura" (0-1, pulso no início de cada sílaba, para o micro-movimento).
 */
import type { Fala, Palavra } from "../audio/trilhas";
import { VISEMAS, type Humor, type Visema } from "./expressoes";

const FORCA: Record<string, number> = { a: 5, o: 4, e: 3, i: 2, u: 1 };

type Silaba = { visema: Visema; fecharAntes: boolean };

/** "Lúcio," → [{u}, {i}] ; "mostrar" → [{o}, {a}]. */
export const silabas = (texto: string): Silaba[] => {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
  const out: Silaba[] = [];
  const re = /([^aeiou]*)([aeiou]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const vogal = [...m[2]].sort((a, b) => FORCA[b] - FORCA[a])[0] as Visema;
    out.push({ visema: vogal, fecharAntes: /[mbp]$/.test(m[1]) });
  }
  return out.length ? out : [{ visema: "e", fecharAntes: false }];
};

const palavrasFaladas = (fala: Fala) => fala.palavras.filter((p) => !p.texto.startsWith("[")); // ignora tags

/** Palavras com ênfase (longas ou com ! ?): disparam sobrancelha e aceno de cabeça. */
export const palavrasEnfase = (fala: Fala): Palavra[] =>
  palavrasFaladas(fala).filter((p) => p.fim - p.inicio >= 0.32 || /[!?]/.test(p.texto));

export type BocaFalando = { boca: string; abertura: number };

export const bocaNoQuadro = (
  frame: number,
  fala: Fala,
  inicioFala: number,
  fps: number,
  o: { humor?: Humor; colar?: number } = {},
): BocaFalando | null => {
  const v = VISEMAS[o.humor ?? "feliz"];
  const colar = (o.colar ?? 3) / fps;
  const palavras = palavrasFaladas(fala);
  if (palavras.length === 0) return null;
  const t = (frame - inicioFala) / fps;
  if (t < palavras[0].inicio - 0.03 || t > palavras[palavras.length - 1].fim + 0.06) return null;

  const i = palavras.findIndex((p, k) => {
    const prox = palavras[k + 1];
    const fim = prox && prox.inicio - p.fim < colar ? prox.inicio : p.fim; // cola pausas curtas
    return t >= p.inicio - 0.03 && t < fim;
  });
  if (i < 0) return { boca: v.m, abertura: 0 };

  const p = palavras[i];
  const sil = silabas(p.texto);
  const dur = Math.max(p.fim - p.inicio, 1 / fps);
  const k = Math.min(sil.length - 1, Math.max(0, Math.floor(((t - p.inicio) / dur) * sil.length)));
  const inicioSil = (frame - inicioFala) - (p.inicio + (dur * k) / sil.length) * fps; // frames desde o início da sílaba
  const s = sil[k];
  if (s.fecharAntes && inicioSil < 2) return { boca: v.m, abertura: 0 };
  const abertura = Math.max(0, 1 - Math.max(0, inicioSil) / 6); // pulso: abre forte e acomoda
  return { boca: v[s.visema], abertura };
};

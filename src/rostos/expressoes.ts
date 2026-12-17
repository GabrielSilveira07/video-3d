/**
 * Catálogo de expressões (gerado por scripts/slice_expressions.py → expressoes.json).
 * Uma expressão pode ser referida por id ("e05"), nome ("rindo") ou arquivo ("e05_rindo").
 */
import catalogo from "./expressoes.json";

export type Expressao = { id: string; nome: string; arquivo: string };
export const EXPRESSOES: Expressao[] = catalogo;

export const indiceExpressao = (chave: string): number => {
  const i = EXPRESSOES.findIndex(
    (e) => e.id === chave || e.nome === chave || e.arquivo.endsWith(`/${chave}.png`) || `${e.id}_${e.nome}` === chave,
  );
  if (i < 0) throw new Error(`Expressão desconhecida: "${chave}". Veja src/rostos/expressoes.json.`);
  return i;
};

/** Marca de expressão numa linha do tempo: a partir do frame `de`, usar `expressao`. */
export type MarcaExpressao = { de: number; expressao: string };

/** Expressão vigente no frame: a última marca cujo `de` já passou. */
export const expressaoNoQuadro = (frame: number, marcas: MarcaExpressao[], padrao = "neutro"): string => {
  let atual = padrao;
  for (const m of [...marcas].sort((a, b) => a.de - b.de)) {
    if (frame >= m.de) atual = m.expressao;
  }
  return atual;
};

/** Pares boca aberta/fechada por humor, usados na fala (lip flap). */
export const BOCAS = {
  feliz: { aberta: "feliz", fechada: "sorriso" },
  neutro: { aberta: "surpreso", fechada: "neutro" },
  preocupado: { aberta: "assustado", fechada: "preocupado" },
  bravo: { aberta: "furioso", fechada: "bravo" },
} as const;
export type Humor = keyof typeof BOCAS;

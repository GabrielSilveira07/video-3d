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

/** Frames desde a última troca de expressão (Infinity se ainda não houve troca depois do início). */
export const quadrosDesdeTroca = (frame: number, marcas: MarcaExpressao[]): number => {
  const trocas = marcas.map((m) => m.de).filter((de) => de > 0 && de <= frame);
  return trocas.length ? frame - Math.max(...trocas) : Infinity;
};

/** Próxima troca de expressão a partir do frame (Infinity se não houver). */
export const quadrosAteTroca = (frame: number, marcas: MarcaExpressao[]): number => {
  const trocas = marcas.map((m) => m.de).filter((de) => de > frame);
  return trocas.length ? Math.min(...trocas) - frame : Infinity;
};

/**
 * Bocas de fala (visemas) por humor, escolhidas do kit pela forma da boca:
 * a = bem aberta, e/i = sorriso aberto, o = redonda grande, u = redonda pequena, m = fechada (M/B/P e pausas).
 */
export const VISEMAS = {
  feliz: { a: "rindo", e: "feliz", i: "feliz", o: "espantado", u: "surpreso", m: "sorriso" },
  neutro: { a: "espantado", e: "assustado", i: "assustado", o: "espantado", u: "surpreso", m: "neutro" },
  preocupado: { a: "assustado", e: "nervoso", i: "nervoso", o: "espantado", u: "surpreso", m: "preocupado" },
  bravo: { a: "furioso", e: "raiva", i: "raiva", o: "furioso", u: "surpreso", m: "bravo" },
} as const;
export type Humor = keyof typeof VISEMAS;
export type Visema = keyof (typeof VISEMAS)["feliz"];

/** Olhos: piscada usa meia-pálpebra → fechado → meia-pálpebra. */
export const PISCADA = { meio: "cansado", fechado: "sereno" } as const;

/** Expressões que já têm os olhos fechados ou ocupados (não piscam). */
export const SEM_PISCADA = new Set([
  "rindo", "alegre", "contente", "sereno", "piscada", "lingua_piscada", "lingua", "apaixonado",
  "beijo_coracao", "beijo", "envergonhado", "chorando", "nocauteado", "tonto", "sonolento", "cansado",
]);

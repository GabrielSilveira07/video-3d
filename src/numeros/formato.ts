/**
 * Formatação de números para tela, em pt-BR, no padrão das referências: "260 MIL", "R$ 1,2 MILHÃO".
 */
const UNIDADES = [
  { valor: 1e9, singular: "BILHÃO", plural: "BILHÕES" },
  { valor: 1e6, singular: "MILHÃO", plural: "MILHÕES" },
  { valor: 1e3, singular: "MIL", plural: "MIL" },
];

const decimal = (n: number, casas: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: casas });

/** Compacto: 1.200.000 → "1,2 MILHÃO"; 260.000 → "260 MIL"; 950 → "950". */
export const compacto = (valor: number, o: { moeda?: boolean; casas?: number } = {}): string => {
  const prefixo = o.moeda ? "R$ " : "";
  const abs = Math.abs(valor);
  for (const u of UNIDADES) {
    if (abs >= u.valor) {
      const n = valor / u.valor;
      const texto = decimal(n, o.casas ?? (n < 10 ? 1 : 0));
      return `${prefixo}${texto} ${Math.abs(n) < 2 ? u.singular : u.plural}`;
    }
  }
  return `${prefixo}${decimal(valor, o.casas ?? 0)}`;
};

/** Completo com separador de milhar: 1200000 → "1.200.000" (ou "R$ 1.200.000,00" com moeda). */
export const completo = (valor: number, o: { moeda?: boolean } = {}): string =>
  o.moeda
    ? valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 });

/** Percentual: 0.237 → "23,7%". */
export const percentual = (fracao: number, casas = 1): string => `${decimal(fracao * 100, casas)}%`;

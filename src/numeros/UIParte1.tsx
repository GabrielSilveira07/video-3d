/**
 * UI da Parte 1 ("Como é hoje"): trilha de etapas, título com destaque, cartão de custo e selo GANHO.
 * Camada 2D sobre o 3D, reutilizável pelos blocos 1–4. Cores só de PALETA; tudo função do frame.
 */
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE, PALETA } from "../estilo/tema";

const fonte: React.CSSProperties = { fontFamily: FONTE.familia, fontWeight: FONTE.peso };
const sombra = `0 6px 18px ${PALETA.marinho}55`;

/** Entrada com molejo (0→1) a partir de `inicio`. */
const usePop = (inicio: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - inicio, fps, config: { damping: 12, stiffness: 150, mass: 0.7 } });
};

/** Trilha de etapas no topo: atual em amarelo, concluídas em verde com check. */
export const TrilhaEtapas: React.FC<{ total?: number; atual: number; inicio?: number }> = ({ total = 4, atual, inicio = 0 }) => {
  const p = usePop(inicio);
  return (
    <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * -30}px)` }}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const feito = n < atual;
        const cor = n === atual ? PALETA.amarelo : feito ? PALETA.verde : PALETA.branco;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && <div style={{ width: 90, height: 8, background: feito || n === atual ? PALETA.verde : `${PALETA.branco}aa` }} />}
            <div style={{ ...fonte, width: 84, height: 84, borderRadius: 42, background: cor, color: PALETA.texto, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: sombra, border: `5px solid ${PALETA.marinho}` }}>
              {feito ? "✓" : n}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Título branco com a palavra-chave em amarelo. */
export const Titulo: React.FC<{ antes: string; destaque: string; depois?: string; inicio: number; y?: number }> = ({ antes, destaque, depois = "", inicio, y = 210 }) => {
  const p = usePop(inicio);
  return (
    <div style={{ ...fonte, position: "absolute", top: y, left: 60, right: 60, textAlign: "center", fontSize: 68, lineHeight: 1.08, color: PALETA.branco, textShadow: `0 4px 0 ${PALETA.marinho}, 0 8px 22px ${PALETA.marinho}88`, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
      {antes}
      <span style={{ color: PALETA.amarelo }}>{destaque}</span>
      {depois}
    </div>
  );
};

export type LinhaCusto = { rotulo: string; valor: number | null; unidade: "h" | "R$" };

/** Cartão de custo: cabeçalho escuro + linhas com valor laranja em contagem. `null` mostra "—". */
export const CartaoCusto: React.FC<{ setor: string; linhas: LinhaCusto[]; inicio: number; y?: number }> = ({ setor, linhas, inicio, y = 380 }) => {
  const frame = useCurrentFrame();
  const p = usePop(inicio);
  if (frame < inicio) return null;
  const valorTela = (l: LinhaCusto, i: number) => {
    if (l.valor === null) return l.unidade === "R$" ? "R$ —" : "— h";
    const v = interpolate(frame, [inicio + 8 + i * 8, inicio + 38 + i * 8], [0, l.valor], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return l.unidade === "R$" ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h`;
  };
  return (
    <div style={{ ...fonte, position: "absolute", top: y, left: 150, right: 150, borderRadius: 28, overflow: "hidden", background: PALETA.branco, boxShadow: sombra, opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})` }}>
      <div style={{ background: PALETA.marinho, color: PALETA.branco, fontSize: 38, padding: "14px 30px" }}>{setor}</div>
      {linhas.map((l, i) => (
        <div key={l.rotulo} style={{ display: "flex", justifyContent: "space-between", padding: "12px 30px", fontSize: 34, color: PALETA.texto, borderTop: i ? `3px solid ${PALETA.paredeInterna}` : undefined }}>
          <span>{l.rotulo}</span>
          <span style={{ color: PALETA.copelLaranja }}>{valorTela(l, i)}</span>
        </div>
      ))}
    </div>
  );
};

/** Selo verde GANHO no rodapé. `valor` null mostra "R$ —". */
export const SeloGanho: React.FC<{ base: string; valor: number | null; inicio: number }> = ({ base, valor, inicio }) => {
  const frame = useCurrentFrame();
  const p = usePop(inicio);
  if (frame < inicio) return null;
  const texto = valor === null ? "R$ —" : valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return (
    <div style={{ ...fonte, position: "absolute", bottom: 120, left: 70, right: 70, borderRadius: 30, background: PALETA.verde, color: PALETA.branco, padding: "22px 30px", textAlign: "center", boxShadow: sombra, border: `5px solid ${PALETA.branco}`, transform: `scale(${p})` }}>
      <div style={{ fontSize: 30, opacity: 0.9 }}>COM O ELABORADOR · {base}</div>
      <div style={{ fontSize: 64 }}>GANHO · {texto}</div>
    </div>
  );
};

/**
 * UI da Parte 1 ("Como é hoje"): trilha de etapas, título com destaque, balão de pergunta,
 * cartão de h.h e selo GANHO. Camada 2D sobre o 3D; cores só de PALETA; tudo função do frame.
 * Arquivo novo (bloco 2): o coordenador pode promover para uso comum dos blocos 1–4.
 */
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE, PALETA } from "../estilo/tema";

const base: React.CSSProperties = { position: "absolute", fontFamily: FONTE.familia, fontWeight: FONTE.peso, lineHeight: 1.05 };
const SOMBRA = "0 10px 28px rgba(20,20,26,0.28)";

const usePop = (inicio: number, saida?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: frame - inicio, fps, config: { damping: 11, stiffness: 150, mass: 0.7 } });
  const sai = saida === undefined ? 1 : interpolate(frame, [saida, saida + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  return { frame, visivel: frame >= inicio && sai > 0, k: entra * sai };
};

/** Trilha de etapas: atual em amarelo, concluídas em verde com check. `concluiEm[i]` = frame em que a etapa i+1 fica verde. */
export const TrilhaEtapas: React.FC<{ total?: number; atual: number; trocaEm?: number; y?: number }> = ({ total = 4, atual, trocaEm = 0, y = 4.2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - trocaEm, fps, config: { damping: 12, stiffness: 140 } });
  const etapaAtual = frame >= trocaEm ? atual : atual - 1;
  const D = 92;
  return (
    <div style={{ ...base, left: 0, right: 0, top: `${y}%`, display: "flex", justifyContent: "center", alignItems: "center" }}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const feita = n < etapaAtual;
        const ativa = n === etapaAtual;
        const escala = ativa && frame >= trocaEm ? 0.8 + 0.2 * t : 1;
        const cor = feita ? PALETA.verde : ativa ? PALETA.amarelo : PALETA.branco;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && <div style={{ width: 70, height: 10, borderRadius: 5, background: n <= etapaAtual ? PALETA.verde : "rgba(255,255,255,0.75)" }} />}
            <div
              style={{
                width: D, height: D, borderRadius: D, background: cor, color: PALETA.texto, fontSize: 46,
                display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${PALETA.texto}`,
                transform: `scale(${escala})`, boxShadow: SOMBRA, opacity: feita || ativa ? 1 : 0.85,
              }}
            >
              {feita ? "✓" : n}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Título branco com a palavra-chave em amarelo. */
export const Titulo: React.FC<{ destaque: string; resto: string; inicio: number; y?: number }> = ({ destaque, resto, inicio, y = 12 }) => {
  const { visivel, k } = usePop(inicio);
  if (!visivel) return null;
  return (
    <div
      style={{
        ...base, left: "6%", right: "6%", top: `${y}%`, textAlign: "center", fontSize: 76, color: PALETA.branco,
        opacity: Math.min(1, k), transform: `translateY(${(1 - k) * 40}px)`,
        textShadow: `0 4px 0 ${PALETA.texto}, 0 0 24px rgba(20,20,26,0.45)`,
      }}
    >
      <span style={{ color: PALETA.amarelo }}>{destaque}</span> {resto}
    </div>
  );
};

/** Balão de pergunta laranja com entrada com molejo. */
export const BalaoPergunta: React.FC<{ texto: string; inicio: number; saida: number; x?: number; y?: number }> = ({ texto, inicio, saida, x = 50, y = 30 }) => {
  const { visivel, k } = usePop(inicio, saida);
  if (!visivel) return null;
  return (
    <div style={{ ...base, left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${k}) rotate(${(1 - k) * -8}deg)` }}>
      <div style={{ background: PALETA.copelLaranja, color: PALETA.branco, fontSize: 70, padding: "30px 48px", borderRadius: 48, border: `6px solid ${PALETA.texto}`, boxShadow: SOMBRA, whiteSpace: "nowrap" }}>
        {texto}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -34, width: 0, height: 0, transform: "translateX(-50%)", borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `38px solid ${PALETA.texto}` }} />
      <div style={{ position: "absolute", left: "50%", bottom: -24, width: 0, height: 0, transform: "translateX(-50%)", borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `28px solid ${PALETA.copelLaranja}` }} />
    </div>
  );
};

/** Linha do cartão. `valor` null = ainda sem número ("—"); senão conta de 0 até o valor. */
export type LinhaHH = { rotulo: string; valor: number | null; prefixo?: string; sufixo: string };

const numeroBR = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Cartão de h.h: cabeçalho escuro com o setor; valores em laranja com contagem animada. */
export const CartaoHH: React.FC<{ setor: string; linhas: LinhaHH[]; inicio: number; x?: number; y?: number }> = ({ setor, linhas, inicio, x = 50, y = 25 }) => {
  const { frame, visivel, k } = usePop(inicio);
  if (!visivel) return null;
  return (
    <div style={{ ...base, left: `${x}%`, top: `${y}%`, width: 820, transform: `translate(-50%, 0) scale(${k})`, transformOrigin: "50% 0", boxShadow: SOMBRA, borderRadius: 36, overflow: "hidden", border: `6px solid ${PALETA.texto}` }}>
      <div style={{ background: PALETA.marinho, color: PALETA.branco, fontSize: 48, padding: "22px 36px" }}>{setor}</div>
      <div style={{ background: PALETA.branco, padding: "10px 36px 18px" }}>
        {linhas.map((l, i) => {
          const ini = inicio + 10 + i * 12;
          const c = interpolate(frame, [ini, ini + 30], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const v = l.valor === null ? "—" : numeroBR(l.valor * c);
          return (
            <div key={l.rotulo} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "16px 0", borderTop: i ? `3px solid ${PALETA.paredeInterna}` : "none", opacity: frame >= ini ? 1 : 0.25 }}>
              <span style={{ fontSize: 40, color: PALETA.texto }}>{l.rotulo}</span>
              <span style={{ fontSize: 50, color: PALETA.copelLaranja, fontVariantNumeric: "tabular-nums" }}>
                {l.prefixo ?? ""}{v} {l.sufixo}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Selo GANHO verde no rodapé: "COM O ELABORADOR · GANHO · [base] · [valor]". */
export const SeloGanho: React.FC<{ base: string; valor: string; inicio: number; y?: number }> = ({ base: texto, valor, inicio, y = 86 }) => {
  const { visivel, k } = usePop(inicio);
  if (!visivel) return null;
  return (
    <div style={{ ...base, left: "50%", top: `${y}%`, transform: `translate(-50%, -50%) scale(${k})`, background: PALETA.verde, color: PALETA.branco, border: `6px solid ${PALETA.texto}`, borderRadius: 40, boxShadow: SOMBRA, padding: "22px 40px", textAlign: "center", width: 900 }}>
      <div style={{ fontSize: 32, letterSpacing: "0.06em", opacity: 0.92 }}>COM O ELABORADOR</div>
      <div style={{ fontSize: 66, color: PALETA.amarelo, margin: "6px 0", WebkitTextStroke: `2px ${PALETA.texto}`, paintOrder: "stroke fill" }}>GANHO</div>
      <div style={{ fontSize: 38 }}>{texto} · {valor}</div>
    </div>
  );
};

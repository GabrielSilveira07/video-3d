import { useVideoConfig as usePalcoConfig } from "remotion";
/**
 * UI 2D da Parte 1 ("Como é hoje"): trilha de etapas, título com destaque, balão de pergunta,
 * cartão de custo e selo GANHO. Linguagem visual de docs/briefing/anexos/05.
 * UI ÚNICA da Parte 1, compartilhada por todos os blocos (unificada a partir dos blocos 1 e 3).
 * Valor `null` aparece como "—" (dado ainda não definido).
 */
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE, PALETA } from "../estilo/tema";
import { completo } from "./formato";

const fonte = { fontFamily: FONTE.familia, fontWeight: FONTE.peso } as const;
const sombra = "0 6px 18px rgba(0,0,0,0.25)";
const contorno = `-3px -3px 0 ${PALETA.texto}, 3px -3px 0 ${PALETA.texto}, -3px 3px 0 ${PALETA.texto}, 3px 3px 0 ${PALETA.texto}, 0 6px 10px rgba(0,0,0,0.35)`;

/** Entrada com molejo (0→1) a partir de `inicio`; sai em `fim` (opcional). */
const usePop = (inicio: number, fim?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < inicio) return 0;
  const entra = spring({ frame: frame - inicio, fps, config: { damping: 10, stiffness: 170, mass: 0.7 } });
  const sai = fim === undefined ? 1 : interpolate(frame, [fim, fim + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return entra * sai;
};

export const ETAPAS = ["Análise técnica", "BackOffice", "Viabilidade em campo", "Fábrica de projetos"];
/** Trilha estendida dos blocos 5 e 6. */
export const ETAPAS_6 = [...ETAPAS, "Obras do PO", "Melhorias de BT"];

/** Trilha no topo: concluídas em verde com check, atual em amarelo. */
const TrilhaEtapasBase: React.FC<{ atual: number; etapas?: string[] }> = ({ atual, etapas = ETAPAS }) => (
  <div style={{ position: "absolute", top: 40, left: 60, right: 60, display: "flex", justifyContent: "space-between", ...fonte }}>
    <div style={{ position: "absolute", top: 28, left: 60, right: 60, height: 6, background: "rgba(255,255,255,0.55)", borderRadius: 3 }} />
    <div style={{ position: "absolute", top: 28, left: 60, width: `calc((100% - 120px) * ${(atual - 1) / (etapas.length - 1)})`, height: 6, background: PALETA.verde, borderRadius: 3 }} />
    {etapas.map((nome, i) => {
      const n = i + 1;
      const feita = n < atual;
      const cor = feita ? PALETA.verde : n === atual ? PALETA.amarelo : PALETA.branco;
      return (
        <div key={nome} style={{ width: etapas.length > 4 ? 120 : 140, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, zIndex: 1 }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: cor, color: feita ? PALETA.branco : PALETA.texto, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, boxShadow: sombra }}>
            {feita ? "✓" : n}
          </div>
          <div style={{ fontSize: 22, color: PALETA.texto, textAlign: "center", lineHeight: 1.05 }}>{nome}</div>
        </div>
      );
    })}
  </div>
);

/** Título branco com contorno; `destaque` em amarelo. */
const TituloBase: React.FC<{ partes: { t: string; destaque?: boolean }[]; inicio: number; fim?: number; y?: number }> = ({ partes, inicio, fim, y = 230 }) => {
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 70, right: 70, textAlign: "center", fontSize: 66, lineHeight: 1.1, color: PALETA.branco, textShadow: contorno, transform: `scale(${p})`, opacity: Math.min(1, p * 1.5), ...fonte }}>
      {partes.map((s, i) => <span key={i} style={{ color: s.destaque ? PALETA.amarelo : PALETA.branco }}>{s.t}</span>)}
    </div>
  );
};

/** Balão de pergunta laranja, com molejo. */
const BalaoBase: React.FC<{ texto: string; inicio: number; fim: number; x?: number; y?: number }> = ({ texto, inicio, fim, x = 50, y = 33 }) => {
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${p}) rotate(${-4 + (1 - p) * -8}deg)`, ...fonte }}>
      <div style={{ background: PALETA.copelLaranja, color: PALETA.branco, fontSize: 60, padding: "20px 40px", borderRadius: 28, boxShadow: sombra, whiteSpace: "nowrap" }}>{texto}</div>
      <div style={{ position: "absolute", left: "50%", bottom: -22, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `26px solid ${PALETA.copelLaranja}` }} />
    </div>
  );
};

export type Unidade = "R$" | "h";

/** Valor que conta de 0 até `valor` (pt-BR). Em reais com centavos; em horas com 1 casa. `null` mostra "—". */
const Valor: React.FC<{ valor: number | null; inicio: number; dur?: number; unidade?: Unidade }> = ({ valor, inicio, dur = 30, unidade = "R$" }) => {
  const frame = useCurrentFrame();
  if (valor === null) return <>{unidade === "R$" ? "R$ —" : "— h"}</>;
  const v = interpolate(frame, [inicio, inicio + dur], [0, valor], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const n = frame >= inicio + dur ? valor : v;
  return <>{unidade === "R$" ? completo(n, { moeda: true }) : `${n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h`}</>;
};

export type LinhaCusto = { rotulo: string; valor: number | null; de: number; total?: boolean; unidade?: Unidade };

/** Cartão de custo: cabeçalho escuro + linhas com valores laranja animados. */
const CartaoCustoBase: React.FC<{ titulo: string; linhas: LinhaCusto[]; rodape?: string; inicio: number; fim?: number; y?: number }> = ({ titulo, linhas, rodape, inicio, fim, y = 400 }) => {
  const frame = useCurrentFrame();
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 150, right: 150, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.4), borderRadius: 22, overflow: "hidden", boxShadow: sombra, background: PALETA.branco, ...fonte }}>
      <div style={{ background: PALETA.marinho, color: PALETA.branco, fontSize: 32, padding: "16px 30px", letterSpacing: 1 }}>{titulo.toUpperCase()}</div>
      {linhas.map((l) => {
        const a = interpolate(frame, [l.de, l.de + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={l.rotulo} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 30px", fontSize: l.total ? 38 : 30, color: PALETA.texto, borderTop: l.total ? `3px solid ${PALETA.marinho}` : "none", opacity: a, transform: `translateX(${(1 - a) * 30}px)` }}>
            <span>{l.rotulo}</span>
            <span style={{ color: PALETA.copelLaranja }}><Valor valor={l.valor} inicio={l.de} unidade={l.unidade} /></span>
          </div>
        );
      })}
      {rodape && <div style={{ padding: "0 30px 16px", fontSize: 24, color: PALETA.marinho, opacity: 0.7, textAlign: "right" }}>{rodape}</div>}
    </div>
  );
};

/** Selo verde de GANHO no rodapé. */
const SeloGanhoBase: React.FC<{ base: string; valor: number | null; detalhe?: string; inicio: number; fim?: number; unidade?: Unidade }> = ({ base, valor, detalhe, inicio, fim, unidade }) => {
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", bottom: 110, left: "50%", transform: `translateX(-50%) scale(${p}) rotate(${(1 - p) * 6}deg)`, background: PALETA.verde, color: PALETA.branco, borderRadius: 26, padding: "22px 54px", textAlign: "center", boxShadow: sombra, border: `5px solid ${PALETA.branco}`, minWidth: 600, ...fonte }}>
      <div style={{ fontSize: 26, letterSpacing: 2, opacity: 0.9 }}>COM O ELABORADOR</div>
      <div style={{ fontSize: 64, lineHeight: 1.05 }}>GANHO</div>
      <div style={{ fontSize: 26, opacity: 0.9 }}>{base}</div>
      <div style={{ fontSize: 58, lineHeight: 1.15 }}><Valor valor={valor} inicio={inicio + 6} unidade={unidade} /></div>
      {detalhe && <div style={{ fontSize: 28 }}>{detalhe}</div>}
    </div>
  );
};

/** Selo de função futura (sem dados): etapa que poderá ser coberta pelo White Rabbit. */
const SeloFuturoBase: React.FC<{ texto: string; inicio: number; fim?: number }> = ({ texto, inicio, fim }) => {
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", bottom: 110, left: "50%", transform: `translateX(-50%) scale(${p}) rotate(${(1 - p) * 6}deg)`, background: PALETA.marinho, color: PALETA.branco, borderRadius: 26, padding: "22px 54px", textAlign: "center", boxShadow: sombra, border: `5px solid ${PALETA.amarelo}`, minWidth: 600, ...fonte }}>
      <div style={{ fontSize: 26, letterSpacing: 2, color: PALETA.amarelo }}>EM BREVE</div>
      <div style={{ fontSize: 56, lineHeight: 1.1 }}>Função futura</div>
      <div style={{ fontSize: 28, opacity: 0.9 }}>{texto}</div>
    </div>
  );
};

/** Pin de localização simples (sem coordenadas: dado não informado). */
const PinBase: React.FC<{ x: number; y: number; inicio: number; fim?: number }> = ({ x, y, inicio, fim }) => {
  const p = usePop(inicio, fim);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -100%) scale(${p})`, transformOrigin: "50% 100%" }}>
      <div style={{ width: 90, height: 90, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: PALETA.copelLaranja, border: `6px solid ${PALETA.branco}`, boxShadow: sombra, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 28, height: 28, borderRadius: 14, background: PALETA.branco }} />
      </div>
    </div>
  );
};

/** Clarão que esconde a travessia pela janela (pico em `centro`). */
export const Clarao: React.FC<{ centro: number; meia?: number }> = ({ centro, meia = 9 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [centro - meia, centro, centro + meia], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: PALETA.sol, opacity: o }} />;
};

/**
 * Palco da UI: no Reels, nada muda. No horizontal, a UI vive numa coluna central com as proporções do
 * Reels (1080×1920 escalado para a altura do quadro), mantendo posições e tamanhos relativos.
 */
const Palco: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = usePalcoConfig();
  if (height >= width) return <>{children}</>;
  const s = height / 1920;
  return (
    <div style={{ position: "absolute", top: 0, left: (width - 1080 * s) / 2, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: "0 0", pointerEvents: "none" }}>
      {children}
    </div>
  );
};
export const TrilhaEtapas: React.FC<React.ComponentProps<typeof TrilhaEtapasBase>> = (p) => <Palco><TrilhaEtapasBase {...p} /></Palco>;
export const Titulo: React.FC<React.ComponentProps<typeof TituloBase>> = (p) => <Palco><TituloBase {...p} /></Palco>;
export const Balao: React.FC<React.ComponentProps<typeof BalaoBase>> = (p) => <Palco><BalaoBase {...p} /></Palco>;
export const CartaoCusto: React.FC<React.ComponentProps<typeof CartaoCustoBase>> = (p) => <Palco><CartaoCustoBase {...p} /></Palco>;
export const SeloGanho: React.FC<React.ComponentProps<typeof SeloGanhoBase>> = (p) => <Palco><SeloGanhoBase {...p} /></Palco>;
export const SeloFuturo: React.FC<React.ComponentProps<typeof SeloFuturoBase>> = (p) => <Palco><SeloFuturoBase {...p} /></Palco>;
export const Pin: React.FC<React.ComponentProps<typeof PinBase>> = (p) => <Palco><PinBase {...p} /></Palco>;

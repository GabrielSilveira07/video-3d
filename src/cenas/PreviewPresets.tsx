/**
 * Preview dos presets de cenário: Lúcio parado (piscando, respirando) e câmera em arco lento
 * do plano geral ao inteiro. Serve para validar e escolher enquadramentos de cada preset.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { usePlanos } from "../camera/camera";
import type { Clima } from "../cenario/Ambiente";
import { Escritorio, PONTOS_ESCRITORIO } from "../cenario/presets/Escritorio";
import { PONTOS_RURAL, Rural } from "../cenario/presets/Rural";
import { PONTOS_URBANO, Urbano } from "../cenario/presets/Urbano";
import { PALETA } from "../estilo/tema";
import { parado } from "../movimentos/poses";
import type { Vec3 } from "../personagens/Modelo";
import { Lucio } from "../personagens/Lucio";
import { rostoNoQuadro } from "../rostos/animacao";
import { Cena3D } from "./Cena3D";

export const PREVIEW_DURACAO = 150;

const PRESETS: Record<string, { Cenario: React.FC; ponto: Vec3; clima: Clima }> = {
  urbano: { Cenario: Urbano, ponto: PONTOS_URBANO.calcada, clima: "externo" },
  rural: { Cenario: Rural, ponto: PONTOS_RURAL.acostamento, clima: "externo" },
  escritorio: { Cenario: Escritorio, ponto: PONTOS_ESCRITORIO.centro, clima: "interno" },
};

export const PreviewPreset: React.FC<{ preset: keyof typeof PRESETS }> = ({ preset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();
  const { Cenario, ponto, clima } = PRESETS[preset];
  const camera = [PLANOS.geral(ponto, 0, 2.5), PLANOS.inteiro(ponto, 90, 0.4), PLANOS.medio(ponto, PREVIEW_DURACAO, -0.6)];
  const rosto = rostoNoQuadro(frame, fps, { marcas: [{ de: 0, expressao: "sorriso" }] });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      <Cena3D camera={camera} foco={[ponto[0], ponto[1] + 1.25, ponto[2]]} clima={clima}>
        <Cenario />
        <Lucio pose={parado(frame, fps)} rosto={rosto} posicao={ponto} />
      </Cena3D>
    </AbsoluteFill>
  );
};

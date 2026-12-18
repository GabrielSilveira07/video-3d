/**
 * Revisão do ciclo de caminhada.
 * - CicloAndarChaves: 1 frame por chave (8 chaves = 2 passos), vista lateral e 3/4, para a folha de aprovação.
 * - CicloAndarPreview: Lúcio andando pela calçada do preset urbano, câmera acompanhando.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { PONTOS_URBANO, Urbano } from "../cenario/presets/Urbano";
import { PALETA } from "../estilo/tema";
import { andar, combinar, parado, velocidadeAndar } from "../movimentos/poses";
import { Lucio } from "../personagens/Lucio";
import { rostoNoQuadro } from "../rostos/animacao";
import { Cena3D } from "./Cena3D";

const PPS_CHAVES = 1.875; // 16 frames por passo → uma chave a cada 4 frames
const NOMES = ["contato", "recuo", "passagem", "elevação"];
export const CHAVES_DURACAO = 16;

export const CicloAndarChaves: React.FC<{ vista: "lateral" | "tres_quartos" }> = ({ vista }) => {
  const f = useCurrentFrame();
  const quadro = f * 4;
  const pose = andar(quadro + 1024, { inicio: 0, duracao: 100000, passosPorSegundo: PPS_CHAVES });
  const lateral = vista === "lateral";
  const cam = lateral ? { quadro: 0, posicao: [6.5, 1.0, 0] as [number, number, number], alvo: [0, 0.85, 0] as [number, number, number], fov: 22 } : { quadro: 0, posicao: [4.0, 1.4, 5.0] as [number, number, number], alvo: [0, 0.85, 0] as [number, number, number], fov: 22 };
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.palco }}>
      <Cena3D camera={[cam]} foco={[0, 0.9, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[8, 48]} />
          <meshLambertMaterial color={PALETA.palco} />
        </mesh>
        <Lucio pose={pose} expressao="sorriso" />
      </Cena3D>
      <div style={{ position: "absolute", bottom: 30, width: "100%", textAlign: "center", fontFamily: "Nunito", fontWeight: 900, fontSize: 56, color: PALETA.texto }}>
        {f + 1}. {NOMES[f % 4]} {f < 4 ? "(esq)" : "(dir)"}
      </div>
    </AbsoluteFill>
  );
};

export const PREVIEW_ANDAR = 150;

export const CicloAndarPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pps = 2;
  const inicio = 15;
  const fim = 125;
  const t = Math.min(Math.max(frame - inicio, 0), fim - inicio) / fps;
  const x = -2.2 + velocidadeAndar(pps) * t; // anda para +X (direita da tela)
  const base = PONTOS_URBANO.calcada;
  const pos: [number, number, number] = [base[0] + x, base[1], base[2] - 0.6];
  const pose = combinar(parado(frame, fps), andar(frame, { inicio, duracao: fim - inicio, passosPorSegundo: pps }), { raiz: { rot: [0, Math.PI / 2 - 0.35, 0] } });
  const rosto = rostoNoQuadro(frame, fps, { marcas: [{ de: 0, expressao: "sorriso" }] });
  const camera = [
    { quadro: 0, posicao: [pos[0] + 0.3, 1.5, 5.2] as [number, number, number], alvo: [pos[0], 0.95, pos[2]] as [number, number, number] },
  ];
  return (
    <AbsoluteFill>
      <Cena3D camera={camera} foco={[pos[0], 1.1, pos[2]]}>
        <Urbano />
        <Lucio pose={pose} rosto={rosto} posicao={pos} />
      </Cena3D>
    </AbsoluteFill>
  );
};

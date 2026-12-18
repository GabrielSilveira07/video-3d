/** Catálogo do pack de poses: um frame por pose (para gerar a folha de aprovação). */
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { criarPlanos } from "../camera/camera";
import { PALETA } from "../estilo/tema";
import { NOMES_POSES, POSES } from "../movimentos/pack";
import { Lucio } from "../personagens/Lucio";
import { Cena3D } from "./Cena3D";

export const PACK_DURACAO = NOMES_POSES.length;

export const PackPoses: React.FC = () => {
  const frame = useCurrentFrame();
  const nome = NOMES_POSES[Math.min(frame, NOMES_POSES.length - 1)];
  const plano = criarPlanos(30, false).inteiro([0, 0, 0], 0, 1.4);
  plano.posicao[1] -= 0.15;
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.palco }}>
      <Cena3D camera={[plano]} foco={[0, 1.0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[8, 48]} />
          <meshLambertMaterial color={PALETA.palco} />
        </mesh>
        <Lucio pose={POSES[nome]} expressao="sorriso" />
      </Cena3D>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", fontFamily: "Nunito", fontWeight: 900, fontSize: 64, color: PALETA.texto }}>
        {String(frame + 1).padStart(2, "0")} {nome.replace(/_/g, " ")}
      </div>
    </AbsoluteFill>
  );
};

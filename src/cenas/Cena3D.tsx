/**
 * Moldura obrigatória de toda cena 3D. Garante por construção as regras visuais do projeto:
 * céu + névoa + luz suave (Ambiente), câmera por keyframes (CameraRig) e lente com
 * profundidade de campo + tone mapping neutro (Lente). Cenas só fornecem conteúdo, câmera e foco.
 */
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { CameraRig, Lente, type QuadroCamera, type Vec3 } from "../camera/camera";
import { Ambiente } from "../cenario/Ambiente";
import { LENTE, RENDERER, fovDoFormato } from "../estilo/tema";

export const Cena3D: React.FC<{
  camera: QuadroCamera[];
  foco: Vec3; // ponto em foco (normalmente a cabeça do personagem)
  children: React.ReactNode;
}> = ({ camera, foco, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows={RENDERER.sombras}
      dpr={1}
      gl={{ toneMapping: RENDERER.toneMapping, antialias: false, preserveDrawingBuffer: true }}
      camera={{ fov: fovDoFormato(width, height), near: LENTE.perto, far: LENTE.longe, position: camera[0].posicao }}
    >
      <Ambiente />
      <CameraRig quadros={camera} />
      {children}
      <Lente foco={foco} />
    </ThreeCanvas>
  );
};

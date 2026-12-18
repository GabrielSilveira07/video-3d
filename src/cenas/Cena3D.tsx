/**
 * Moldura obrigatória de toda cena 3D. Garante por construção as regras visuais do projeto:
 * céu + névoa + luz suave (Ambiente), câmera por keyframes (CameraRig) e lente com
 * profundidade de campo + tone mapping neutro (Lente). Cenas só fornecem conteúdo, câmera e foco.
 */
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { CameraRig, Lente, type QuadroCamera, type Vec3 } from "../camera/camera";
import { Ambiente, type Clima } from "../cenario/Ambiente";
import { LENTE, RENDERER, fovDoFormato } from "../estilo/tema";

export const Cena3D: React.FC<{
  camera: QuadroCamera[];
  foco: Vec3; // ponto em foco (normalmente a cabeça do personagem)
  clima?: Clima; // "externo" (urbano/rural) ou "interno" (escritório)
  rascunho?: boolean; // sem pós-processamento: render rápido para testes (não usar em entrega)
  lente?: React.ReactNode; // substitui a Lente padrão (só para laboratório, ex.: LabMax)
  children: React.ReactNode;
}> = ({ camera, foco, clima = "externo", rascunho = false, lente, children }) => {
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
      <Ambiente clima={clima} />
      <CameraRig quadros={camera} />
      {children}
      {!rascunho && (lente ?? <Lente foco={foco} />)}
    </ThreeCanvas>
  );
};

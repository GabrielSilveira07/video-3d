/**
 * LABORATÓRIO (fora do padrão aprovado): DemoLucio com tudo no máximo, para comparação.
 * - lucio_max.glb: AO assado em cor de vértice + normal maps de tecido/uniforme (scripts/build_lucio_max.py)
 * - reflexo de ambiente só no personagem (PMREM local, não afeta as sombras da cena)
 * - pele com brilho aveludado na borda (sheen quente), sombra de contato sob os pés
 * - lente: AO em resolução cheia/alta qualidade, DOF em resolução cheia, gradação de cor leve
 * Render sugerido com --scale=2 (supersampling) e redução depois.
 */
import { ContactShadows } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Bloom, BrightnessContrast, DepthOfField, EffectComposer, HueSaturation, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Grao, usePlanos, type Vec3 } from "../camera/camera";
import { Urbano } from "../cenario/presets/Urbano";
import { DOF, FILME, PALETA } from "../estilo/tema";
import { aceno, combinar, parado } from "../movimentos/poses";
import { Lucio } from "../personagens/Lucio";
import { rostoNoQuadro } from "../rostos/animacao";
import { Cena3D } from "./Cena3D";

export const LAB_DURACAO = 90;
const LUCIO: Vec3 = [0, 0, 0];

const LenteMax: React.FC<{ foco: Vec3 }> = ({ foco }) => (
  <EffectComposer multisampling={0}>
    <N8AO aoRadius={0.5} distanceFalloff={0.6} intensity={2} quality="ultra" color="#3a4a5a" />
    <DepthOfField target={foco} worldFocusRange={DOF.faixaFoco} bokehScale={DOF.bokeh} resolutionScale={1} />
    <Bloom intensity={FILME.bloom * 1.3} luminanceThreshold={FILME.bloomLimiar} luminanceSmoothing={0.2} mipmapBlur />
    <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    <HueSaturation saturation={0.08} />
    <BrightnessContrast contrast={0.06} />
    <Vignette offset={0.28} darkness={0.36} />
    <SMAA />
    <Grao />
  </EffectComposer>
);

/** Aplica reflexo de ambiente e acabamento extra só nos materiais do personagem. */
const Realce: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const g = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    g.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (!m || !("envMap" in m)) return;
      m.envMap = env;
      m.envMapIntensity = m.name === "capacete" || m.name === "bota" || m.name === "lente" ? 0.3 : 0.08;
      if (m.name === "pele_lucio") {
        m.sheen = 0.25;
        m.sheenColor = new THREE.Color("#ffb08a");
        m.sheenRoughness = 0.4;
      }
      if (m.normalMap) m.normalScale = new THREE.Vector2(0.8, 0.8);
      m.needsUpdate = true;
    });
    pm.dispose();
  });
  return <group ref={g}>{children}</group>;
};

export const LabMax: React.FC<{ max?: boolean }> = ({ max = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();
  const rosto = rostoNoQuadro(frame, fps, { marcas: [{ de: 0, expressao: "sorriso" }] });
  const pose = combinar(parado(frame, fps), aceno(frame, { inicio: 10, duracao: 60, lado: "dir", fps }));
  const camera = [PLANOS.inteiro(LUCIO, 0, 0.6), PLANOS.inteiro(LUCIO, LAB_DURACAO, 0.2)];
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      <Cena3D camera={camera} foco={[0, 1.25, 0]} lente={max ? <LenteMax foco={[0, 1.25, 0]} /> : undefined}>
        <Urbano />
        {max ? (
          <Realce>
            <Lucio pose={pose} rosto={rosto} posicao={LUCIO} modelo="lucio_max" />
          </Realce>
        ) : (
          <Lucio pose={pose} rosto={rosto} posicao={LUCIO} />
        )}
        {max && <ContactShadows position={[0, 0.005, 0]} scale={2.2} far={0.6} blur={2.4} opacity={0.55} resolution={512} frames={1} />}
      </Cena3D>
    </AbsoluteFill>
  );
};

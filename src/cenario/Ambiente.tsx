/**
 * Céu em gradiente, névoa atmosférica e rig de luz suave. Toda cena 3D começa com <Ambiente />.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { LUZ, NEVOA, PALETA } from "../estilo/tema";

/** Esfera invertida com gradiente vertical (horizonte quente → céu azul). Não recebe névoa. */
const Ceu: React.FC = () => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          topo: { value: new THREE.Color(PALETA.ceuTopo) },
          horizonte: { value: new THREE.Color(PALETA.ceuHorizonte) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vPos;
          void main() {
            vPos = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 topo;
          uniform vec3 horizonte;
          varying vec3 vPos;
          void main() {
            float t = smoothstep(-0.05, 0.55, vPos.y);
            gl_FragColor = vec4(mix(horizonte, topo, t), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[100, 32, 16]} />
    </mesh>
  );
};

export const Luzes: React.FC = () => {
  const { hemisferio, chave, preenchimento, contorno, sombra } = LUZ;
  return (
    <>
      <hemisphereLight args={[hemisferio.ceu, hemisferio.chao, hemisferio.intensidade]} />
      <directionalLight
        color={chave.cor}
        intensity={chave.intensidade}
        position={chave.posicao}
        castShadow
        shadow-mapSize={[sombra.mapa, sombra.mapa]}
        shadow-radius={sombra.raio}
        shadow-intensity={sombra.intensidade}
        shadow-bias={sombra.bias}
        shadow-normalBias={sombra.normalBias}
        shadow-camera-left={-sombra.area}
        shadow-camera-right={sombra.area}
        shadow-camera-top={sombra.area}
        shadow-camera-bottom={-sombra.area}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
      />
      <directionalLight color={preenchimento.cor} intensity={preenchimento.intensidade} position={preenchimento.posicao} />
      <directionalLight color={contorno.cor} intensity={contorno.intensidade} position={contorno.posicao} />
    </>
  );
};

export const Ambiente: React.FC = () => (
  <>
    <fog attach="fog" args={[PALETA.nevoa, NEVOA.perto, NEVOA.longe]} />
    <Ceu />
    <Luzes />
  </>
);

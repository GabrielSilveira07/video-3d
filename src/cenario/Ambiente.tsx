/**
 * Céu em gradiente, névoa atmosférica e rig de luz suave. Toda cena 3D começa com <Ambiente />.
 */
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { LUZ, LUZ_INTERNA, NEVOA, PALETA } from "../estilo/tema";

/**
 * Céu: gradiente em três faixas (zênite → meio → horizonte quente), sol com halo na direção da luz
 * chave e faixa baixa que se funde com a névoa (o horizonte não tem "costura"). Não recebe névoa.
 */
const Ceu: React.FC = () => {
  const material = useMemo(() => {
    const sol = new THREE.Vector3(...LUZ.chave.posicao).normalize();
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        topo: { value: new THREE.Color(PALETA.ceuTopo) },
        meio: { value: new THREE.Color(PALETA.ceuMeio) },
        horizonte: { value: new THREE.Color(PALETA.ceuHorizonte) },
        nevoa: { value: new THREE.Color(PALETA.nevoa) },
        corSol: { value: new THREE.Color(PALETA.sol) },
        dirSol: { value: sol },
      },
      vertexShader: /* glsl */ `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 topo, meio, horizonte, nevoa, corSol, dirSol;
        varying vec3 vPos;
        void main() {
          float y = vPos.y;
          vec3 c = mix(horizonte, meio, smoothstep(0.02, 0.25, y));
          c = mix(c, topo, smoothstep(0.25, 0.75, y));
          c = mix(nevoa, c, smoothstep(-0.02, 0.06, y));
          float d = max(dot(normalize(vPos), dirSol), 0.0);
          c += corSol * (pow(d, 600.0) * 1.2 + pow(d, 12.0) * 0.28);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }, []);
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[100, 48, 24]} />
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

/**
 * Mapa de reflexos: gradiente céu → horizonte → chão em equiretangular, convertido por PMREM.
 * Gerado de textura (não de cena): gerar de cena (RoomEnvironment) apagava as sombras no render.
 */
const texturaReflexo = () => {
  const L = 64;
  const A = 32;
  const dados = new Uint8Array(L * A * 4);
  const topo = new THREE.Color(PALETA.ceuTopo);
  const horiz = new THREE.Color(PALETA.ceuHorizonte);
  const chao = new THREE.Color(LUZ.hemisferio.chao);
  for (let y = 0; y < A; y++) {
    const v = 1 - y / (A - 1); // 1 = zênite
    const c = v > 0.5 ? horiz.clone().lerp(topo, Math.min(1, (v - 0.5) * 3)).multiplyScalar(1.6) : chao.clone().multiplyScalar(0.7);
    for (let x = 0; x < L; x++) {
      const i = (y * L + x) * 4;
      dados.set([c.r * 255, c.g * 255, c.b * 255, 255].map((n) => Math.min(255, n)), i);
    }
  }
  const t = new THREE.DataTexture(dados, L, A);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};

const Reflexos: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const textura = useMemo(texturaReflexo, []);
  useLayoutEffect(() => {
    scene.environment = textura;
    scene.environmentIntensity = LUZ.reflexos.intensidade;
    return () => {
      scene.environment = null;
    };
  }, [scene, textura]);
  return null;
};

/** Luz de interior: janela lateral (com sombra), ambiente quente e preenchimento frio. */
export const LuzesInternas: React.FC = () => {
  const { hemisferio, janela, preenchimento } = LUZ_INTERNA;
  const { sombra } = LUZ;
  return (
    <>
      <hemisphereLight args={[hemisferio.ceu, hemisferio.chao, hemisferio.intensidade]} />
      <directionalLight
        color={janela.cor}
        intensity={janela.intensidade}
        position={janela.posicao}
        castShadow
        shadow-mapSize={[sombra.mapa, sombra.mapa]}
        shadow-radius={sombra.raio}
        shadow-intensity={sombra.intensidade}
        shadow-bias={sombra.bias}
        shadow-normalBias={sombra.normalBias}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
      />
      <directionalLight color={preenchimento.cor} intensity={preenchimento.intensidade} position={preenchimento.posicao} />
    </>
  );
};

export type Clima = "externo" | "interno";

export const Ambiente: React.FC<{ clima?: Clima }> = ({ clima = "externo" }) => (
  <>
    {clima === "externo" ? (
      <fog attach="fog" args={[PALETA.nevoa, NEVOA.perto, NEVOA.longe]} />
    ) : (
      <fog attach="fog" args={[PALETA.nevoa, LUZ_INTERNA.nevoa.perto, LUZ_INTERNA.nevoa.longe]} />
    )}
    <Ceu />
    {clima === "externo" ? <Luzes /> : <LuzesInternas />}
    <Reflexos />
  </>
);

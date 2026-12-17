/**
 * Cenário base "bairro": gramado, calçada, linha de postes com fiação (catenária),
 * transformador, casas e árvores estilizadas. Personagem principal na origem, olhando para +Z.
 * Escala real (metros): poste 8,3 m, Lúcio 1,76 m — a escala correta é o que faz o cenário parecer grande.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { PALETA } from "../estilo/tema";
import { Modelo, type Vec3 } from "../personagens/Modelo";
import { entre } from "./aleatorio";
import { texturaCalcada, texturaGramado } from "./texturas";

const LINHA_Z = -3.6; // linha de postes atrás do personagem
const POSTES_X = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
const ALTURA_FIO = 7.62; // altura da travessa do poste.glb
const AFASTAMENTO_FIO = 0.82; // meia-largura da travessa
const FLECHA = 0.35; // quanto o fio cai no meio do vão

/** Fio entre dois pontos com flecha (aproximação de catenária por parábola). */
const Fio: React.FC<{ a: Vec3; b: Vec3 }> = ({ a, b }) => {
  const geometria = useMemo(() => {
    const pa = new THREE.Vector3(...a);
    const pb = new THREE.Vector3(...b);
    const pontos = Array.from({ length: 16 }, (_, i) => {
      const t = i / 15;
      const p = pa.clone().lerp(pb, t);
      p.y -= FLECHA * 4 * t * (1 - t);
      return p;
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 32, 0.018, 5, false);
  }, [a, b]);
  return (
    <mesh geometry={geometria} castShadow>
      <meshStandardMaterial color={PALETA.fio} roughness={0.6} />
    </mesh>
  );
};

/** Árvore estilizada: tronco + copas facetadas sobrepostas. */
const Arvore: React.FC<{ posicao: Vec3; escala: number; semente: number }> = ({ posicao, escala, semente }) => (
  <group position={posicao} scale={escala} rotation={[0, entre(semente, 0, Math.PI), 0]}>
    <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.12, 0.18, 1.8, 7]} />
      <meshStandardMaterial color={PALETA.tronco} roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
      <icosahedronGeometry args={[1.1, 0]} />
      <meshStandardMaterial color={PALETA.folha} roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0.35, 3.1, 0.1]} castShadow receiveShadow>
      <icosahedronGeometry args={[0.75, 0]} />
      <meshStandardMaterial color={PALETA.folhaClara} roughness={0.85} flatShading />
    </mesh>
  </group>
);

const CASAS: { x: number; z: number; escala: number; rot: number }[] = [
  { x: -12, z: -9.5, escala: 1.4, rot: 0.1 },
  { x: -6.5, z: -8.5, escala: 1.25, rot: -0.15 },
  { x: 5.5, z: -9, escala: 1.35, rot: 0.2 },
  { x: 11.5, z: -10.5, escala: 1.5, rot: -0.05 },
];

export const Bairro: React.FC = () => {
  const arvores = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const x = entre(i * 3.1, -22, 22);
        const z = entre(i * 7.7, -20, -6);
        return { x, z, escala: entre(i * 1.9, 0.8, 1.5), semente: i };
      }).filter((a) => CASAS.every((c) => Math.hypot(a.x - c.x, a.z - c.z) > 3.2)),
    [],
  );

  const gramado = useMemo(() => texturaGramado(PALETA.gramado, PALETA.gramadoEscuro), []);
  const calcada = useMemo(() => texturaCalcada(PALETA.caminho, PALETA.caminhoJunta), []);

  return (
    <group>
      {/* Gramado e calçada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[60, 64]} />
        <meshLambertMaterial map={gramado} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.6]} receiveShadow>
        <planeGeometry args={[80, 3.2]} />
        <meshLambertMaterial map={calcada} />
      </mesh>

      {/* Postes com travessa perpendicular à rede, e fios entre eles */}
      {POSTES_X.map((x) => (
        <Modelo key={x} nome="poste" posicao={[x, 0, LINHA_Z]} rotacaoY={Math.PI / 2} />
      ))}
      {POSTES_X.slice(0, -1).flatMap((x, i) =>
        [-AFASTAMENTO_FIO, 0, AFASTAMENTO_FIO].map((dz) => (
          <Fio
            key={`${i}-${dz}`}
            a={[x, ALTURA_FIO + 0.07, LINHA_Z + dz]}
            b={[POSTES_X[i + 1], ALTURA_FIO + 0.07, LINHA_Z + dz]}
          />
        )),
      )}
      {/* Transformador preso ao poste */}
      <Modelo nome="transformador" posicao={[3.5, 5.2, LINHA_Z + 0.45]} escala={0.55} />

      {CASAS.map((c) => (
        <Modelo key={c.x} nome="casa" posicao={[c.x, 0, c.z]} escala={c.escala} rotacaoY={c.rot} />
      ))}
      {arvores.map((a) => (
        <Arvore key={a.semente} posicao={[a.x, 0, a.z]} escala={a.escala} semente={a.semente} />
      ))}
    </group>
  );
};

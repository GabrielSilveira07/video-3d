/** Peças rurais: cerca de madeira, galpão e rede rural em poste de madeira. Origem no chão. */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio } from "../aleatorio";
import { Fio } from "./Fio";

/** Cerca ao longo de X, de x0 a x1, em z. */
export const Cerca: React.FC<{ x0: number; x1: number; z: number; vao?: number }> = ({ x0, x1, z, vao = 2.4 }) => {
  const n = Math.floor((x1 - x0) / vao);
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => (
        <mesh key={i} position={[x0 + i * vao, 0.6, z]} rotation={[0, 0, (aleatorio(i * 3.3) - 0.5) * 0.06]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 1.2, 6]} />
          <meshStandardMaterial color={PALETA.madeira} roughness={0.9} flatShading />
        </mesh>
      ))}
      {[0.55, 0.95].map((y) => (
        <mesh key={y} position={[(x0 + x1) / 2, y, z + 0.06]} castShadow>
          <boxGeometry args={[n * vao, 0.08, 0.04]} />
          <meshStandardMaterial color={PALETA.madeiraClara} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Galpão com telhado em arco e portão frontal. */
export const Galpao: React.FC<{ posicao: Vec3; rotacaoY?: number }> = ({ posicao, rotacaoY = 0 }) => {
  const telhado = useMemo(() => {
    const g = new THREE.CylinderGeometry(4.3, 4.3, 10.6, 24, 1, true, -Math.PI / 2.6, (Math.PI * 2) / 2.6);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
  return (
    <group position={posicao} rotation={[0, rotacaoY, 0]}>
      <RoundedBox args={[8, 3.4, 10]} radius={0.1} position={[0, 1.7, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETA.galpao} roughness={0.85} />
      </RoundedBox>
      <mesh geometry={telhado} position={[0, 0.9, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETA.concreto} roughness={0.5} metalness={0.3} side={2} />
      </mesh>
      <RoundedBox args={[3.2, 2.8, 0.1]} radius={0.04} position={[0, 1.4, 5.02]} castShadow>
        <meshStandardMaterial color={PALETA.moldura} roughness={0.7} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.75, 1.4, 5.09]} rotation={[0, 0, s * 0.8]}>
          <boxGeometry args={[0.1, 3.4, 0.02]} />
          <meshStandardMaterial color={PALETA.galpao} />
        </mesh>
      ))}
    </group>
  );
};

/** Poste de madeira com cruzeta curta (rede monofásica: fase + neutro). */
const PosteMadeira: React.FC<{ posicao: Vec3 }> = ({ posicao }) => (
  <group position={posicao}>
    <mesh position={[0, 4, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.15, 8, 8]} />
      <meshStandardMaterial color={PALETA.madeira} roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 7.5, 0]} castShadow>
      <boxGeometry args={[0.1, 0.1, 1.2]} />
      <meshStandardMaterial color={PALETA.madeiraClara} roughness={0.9} />
    </mesh>
    {[-0.5, 0.5].map((dz) => (
      <mesh key={dz} position={[0, 7.62, dz]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.12, 10]} />
        <meshStandardMaterial color={PALETA.isolador} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

export const RedeRural: React.FC<{ postesX: number[]; z: number; ramais?: { deX: number; para: Vec3 }[] }> = ({ postesX, z, ramais = [] }) => (
  <group>
    {postesX.map((x) => <PosteMadeira key={x} posicao={[x, 0, z]} />)}
    {postesX.slice(0, -1).flatMap((x, i) =>
      [-0.5, 0.5].map((dz) => <Fio key={`${i}${dz}`} a={[x, 7.68, z + dz]} b={[postesX[i + 1], 7.68, z + dz]} flecha={0.6} />),
    )}
    {ramais.map((r, i) => <Fio key={i} a={[r.deX, 7.2, z]} b={r.para} flecha={0.4} espessura={0.012} />)}
  </group>
);

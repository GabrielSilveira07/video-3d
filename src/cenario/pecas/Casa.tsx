/**
 * Casa térrea estilizada (paramétrica): paredes arredondadas, telhado de duas águas com beiral,
 * porta, janelas com moldura e caixa de padrão de entrada com medidor. Frente voltada para +Z.
 * Origem no chão, no centro da casa. Cores sorteadas pela semente (CASAS_CORES).
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { CASAS_CORES, PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio } from "../aleatorio";

const sortear = <T,>(lista: readonly T[], semente: number) => lista[Math.floor(aleatorio(semente) * lista.length)];

const Telhado: React.FC<{ largura: number; profundidade: number; altura: number; cor: string; y: number }> = ({
  largura, profundidade, altura, cor, y,
}) => {
  const geo = useMemo(() => {
    const forma = new THREE.Shape();
    forma.moveTo(-largura / 2, 0);
    forma.lineTo(largura / 2, 0);
    forma.lineTo(0, altura);
    forma.closePath();
    const g = new THREE.ExtrudeGeometry(forma, { depth: profundidade, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    g.translate(0, 0, -profundidade / 2);
    return g;
  }, [largura, profundidade, altura]);
  // cumeeira ao longo de Z (empena voltada para a rua)
  return (
    <mesh geometry={geo} position={[0, y, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={cor} roughness={0.7} flatShading />
    </mesh>
  );
};

const Janela: React.FC<{ posicao: Vec3; largura?: number; altura?: number }> = ({ posicao, largura = 0.9, altura = 0.9 }) => (
  <group position={posicao}>
    <RoundedBox args={[largura + 0.16, altura + 0.16, 0.06]} radius={0.03} castShadow>
      <meshStandardMaterial color={PALETA.moldura} roughness={0.6} />
    </RoundedBox>
    <mesh position={[0, 0, 0.035]}>
      <planeGeometry args={[largura, altura]} />
      <meshStandardMaterial color={PALETA.vidro} roughness={0.15} metalness={0.1} />
    </mesh>
    <mesh position={[0, 0, 0.045]}>
      <boxGeometry args={[0.04, altura, 0.02]} />
      <meshStandardMaterial color={PALETA.moldura} />
    </mesh>
    <mesh position={[0, -altura / 2 - 0.1, 0.06]} castShadow>
      <boxGeometry args={[largura + 0.3, 0.06, 0.16]} />
      <meshStandardMaterial color={PALETA.moldura} roughness={0.6} />
    </mesh>
  </group>
);

export type CasaProps = { posicao: Vec3; rotacaoY?: number; semente: number; largura?: number; profundidade?: number };

/** Ponto (local) onde o ramal de ligação chega na casa: topo da fachada, lado esquerdo. */
export const pontoRamal = (largura = 6, profundidade = 7): Vec3 => [-largura / 2 + 0.6, 2.9, profundidade / 2 + 0.05];

export const Casa: React.FC<CasaProps> = ({ posicao, rotacaoY = 0, semente, largura = 6, profundidade = 7 }) => {
  const parede = sortear(CASAS_CORES.paredes, semente);
  const telhado = sortear(CASAS_CORES.telhados, semente + 3.3);
  const alturaParede = 2.8;
  const z = profundidade / 2;
  const portaX = aleatorio(semente + 9) > 0.5 ? 1.2 : -1.2;
  return (
    <group position={posicao} rotation={[0, rotacaoY, 0]}>
      <RoundedBox args={[largura, alturaParede, profundidade]} radius={0.12} smoothness={3} position={[0, alturaParede / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={parede} roughness={0.9} />
      </RoundedBox>
      {/* rodapé */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[largura + 0.06, 0.3, profundidade + 0.06]} />
        <meshStandardMaterial color={PALETA.concreto} roughness={0.9} />
      </mesh>
      <Telhado largura={largura + 0.9} profundidade={profundidade + 0.9} altura={1.6} cor={telhado} y={alturaParede} />
      {/* porta */}
      <group position={[portaX, 1.05, z + 0.02]}>
        <RoundedBox args={[1.05, 2.15, 0.08]} radius={0.03} castShadow>
          <meshStandardMaterial color={PALETA.moldura} roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.9, 2.05, 0.1]} radius={0.03} position={[0, -0.02, 0.02]}>
          <meshStandardMaterial color={PALETA.porta} roughness={0.55} />
        </RoundedBox>
        <mesh position={[0.32, 0, 0.09]}>
          <sphereGeometry args={[0.04, 12, 8]} />
          <meshStandardMaterial color={PALETA.amarelo} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <Janela posicao={[-portaX, 1.55, z + 0.03]} largura={1.3} />
      <Janela posicao={[largura / 2 + 0.03, 1.55, 0]} largura={1.1} />
      {/* padrão de entrada: caixa com medidor na fachada */}
      <group position={[-largura / 2 + 0.6, 1.4, z + 0.05]}>
        <RoundedBox args={[0.42, 0.6, 0.16]} radius={0.03} castShadow>
          <meshStandardMaterial color={PALETA.concreto} roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0.06, 0.09]}>
          <circleGeometry args={[0.1, 20]} />
          <meshStandardMaterial color={PALETA.vidro} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
          <meshStandardMaterial color={PALETA.fio} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

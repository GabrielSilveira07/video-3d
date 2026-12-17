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
import { compartilhada, texturaReboco, texturaTelhas } from "../texturas";

const sortear = <T,>(lista: readonly T[], semente: number) => lista[Math.floor(aleatorio(semente) * lista.length)];

/** Telhado de duas águas: duas placas com telhas em relevo, empenas na cor da parede e calhas. */
const Telhado: React.FC<{ largura: number; profundidade: number; altura: number; cor: string; corParede: string; y: number; beiral?: number }> = ({
  largura, profundidade, altura, cor, corParede, y, beiral = 0.45,
}) => {
  const telhas = compartilhada("telhas", texturaTelhas);
  const empena = useMemo(() => {
    const f = new THREE.Shape();
    f.moveTo(-largura / 2, 0);
    f.lineTo(largura / 2, 0);
    f.lineTo(0, altura);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, { depth: profundidade - 0.1, bevelEnabled: false });
    g.translate(0, 0, -(profundidade - 0.1) / 2);
    return g;
  }, [largura, profundidade, altura]);
  const ang = Math.atan2(altura, largura / 2);
  const inclinada = Math.hypot(largura / 2, altura) + beiral;
  const comp = profundidade + beiral * 2;
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={empena} castShadow receiveShadow>
        <meshStandardMaterial color={corParede} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh
            position={[s * (largura / 4 + (beiral / 2) * Math.cos(ang)), altura / 2 - (beiral / 2) * Math.sin(ang) + 0.07, 0]}
            rotation={[0, 0, -s * ang]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[inclinada, 0.12, comp]} />
            <meshStandardMaterial color={cor} map={telhas} bumpMap={telhas} bumpScale={2.5} roughness={0.75} />
          </mesh>
          {/* calha na beira do beiral */}
          <mesh position={[s * (largura / 2 + beiral * Math.cos(ang) + 0.02), -beiral * Math.sin(ang) + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, comp, 8, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color={PALETA.moldura} roughness={0.5} side={2} />
          </mesh>
        </group>
      ))}
      {/* cumeeira */}
      <mesh position={[0, altura + 0.13, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, comp, 8]} />
        <meshStandardMaterial color={cor} roughness={0.7} />
      </mesh>
    </group>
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
  const reboco = compartilhada("reboco", texturaReboco);
  const temAntena = aleatorio(semente + 21) > 0.4;
  return (
    <group position={posicao} rotation={[0, rotacaoY, 0]}>
      <RoundedBox args={[largura, alturaParede, profundidade]} radius={0.12} smoothness={3} position={[0, alturaParede / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={parede} map={reboco} roughness={0.92} />
      </RoundedBox>
      {/* rodapé */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[largura + 0.06, 0.3, profundidade + 0.06]} />
        <meshStandardMaterial color={PALETA.concreto} roughness={0.9} />
      </mesh>
      <Telhado largura={largura} profundidade={profundidade} altura={1.6} cor={telhado} corParede={parede} y={alturaParede} />
      {/* caixa d'água atrás da cumeeira e antena */}
      <group position={[0.9, alturaParede + 1.05, -profundidade / 2 + 1.4]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.55, 0.48, 0.75, 20]} />
          <meshStandardMaterial color={PALETA.caixaDagua} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.1, 20]} />
          <meshStandardMaterial color={PALETA.caixaDagua} roughness={0.45} />
        </mesh>
      </group>
      {temAntena && (
        <group position={[-1.2, alturaParede + 1.2, -0.8]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 1.8, 6]} />
            <meshStandardMaterial color={PALETA.grade} metalness={0.5} roughness={0.4} />
          </mesh>
          {[1.2, 1.45, 1.7].map((h, i) => (
            <mesh key={h} position={[0, h, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.01, 0.01, 0.9 - i * 0.2, 5]} />
              <meshStandardMaterial color={PALETA.grade} metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
        </group>
      )}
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

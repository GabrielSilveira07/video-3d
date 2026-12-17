/**
 * Peças de escritório: mesa, monitor (tela com cor/estado), cadeira, planta, estante, quadro branco
 * e luminária pendente. Frente voltada para +Z. Origem no chão.
 */
import { RoundedBox } from "@react-three/drei";
import { PALETA, LUZ_INTERNA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";

type P = { posicao: Vec3; rotacaoY?: number };

export const MESA = { altura: 0.76, largura: 1.6, profundidade: 0.8 } as const;

export const Mesa: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[MESA.largura, 0.05, MESA.profundidade]} radius={0.02} position={[0, MESA.altura, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.45} />
    </RoundedBox>
    {[-1, 1].map((s) => (
      <RoundedBox key={s} args={[0.05, MESA.altura, MESA.profundidade - 0.1]} radius={0.015} position={[s * (MESA.largura / 2 - 0.08), MESA.altura / 2, 0]} castShadow>
        <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
      </RoundedBox>
    ))}
  </group>
);

/** Monitor sobre a mesa (posicao = ponto no tampo). `acesa` liga a tela clara. */
export const Monitor: React.FC<P & { acesa?: boolean }> = ({ posicao, rotacaoY = 0, acesa = true }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[0.22, 0.02, 0.16]} radius={0.008} position={[0, 0.01, 0]} castShadow>
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0.17, -0.02]} castShadow>
      <boxGeometry args={[0.04, 0.32, 0.03]} />
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
    </mesh>
    <RoundedBox args={[0.66, 0.4, 0.035]} radius={0.015} position={[0, 0.42, 0]} castShadow>
      <meshStandardMaterial color={PALETA.telaMonitor} roughness={0.35} />
    </RoundedBox>
    <mesh position={[0, 0.425, 0.019]}>
      <planeGeometry args={[0.61, 0.35]} />
      <meshStandardMaterial
        color={acesa ? PALETA.telaAcesa : PALETA.telaMonitor}
        emissive={acesa ? PALETA.telaAcesa : "#000000"}
        emissiveIntensity={acesa ? 0.55 : 0}
        roughness={0.2}
      />
    </mesh>
    <RoundedBox args={[0.42, 0.02, 0.14]} radius={0.008} position={[0, 0.01, 0.25]} castShadow>
      <meshStandardMaterial color={PALETA.moldura} roughness={0.5} />
    </RoundedBox>
  </group>
);

export const Cadeira: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.04} position={[0, 0.48, 0]} castShadow>
      <meshStandardMaterial color={PALETA.cadeira} roughness={0.8} />
    </RoundedBox>
    <RoundedBox args={[0.48, 0.55, 0.07]} radius={0.04} position={[0, 0.82, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
      <meshStandardMaterial color={PALETA.cadeira} roughness={0.8} />
    </RoundedBox>
    <mesh position={[0, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, 0.45, 8]} />
      <meshStandardMaterial color={PALETA.pernaMesa} metalness={0.5} roughness={0.3} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[0.17 * Math.sin((i * 2 * Math.PI) / 5), 0.04, 0.17 * Math.cos((i * 2 * Math.PI) / 5)]} rotation={[0, (i * 2 * Math.PI) / 5, 0]}>
        <boxGeometry args={[0.04, 0.03, 0.34]} />
        <meshStandardMaterial color={PALETA.pernaMesa} metalness={0.5} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

export const Planta: React.FC<P & { escala?: number; semente?: number }> = ({ posicao, escala = 1, semente = 1 }) => (
  <group position={posicao} scale={escala}>
    <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.44, 16]} />
      <meshStandardMaterial color={PALETA.vaso} roughness={0.7} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + aleatorio(semente + i);
      const inc = entre(semente + i * 2, 0.25, 0.6);
      return (
        <mesh key={i} position={[0.1 * Math.cos(a), 0.75, 0.1 * Math.sin(a)]} rotation={[Math.sin(a) * inc, 0, -Math.cos(a) * inc]} castShadow>
          <coneGeometry args={[0.1, 0.75, 5]} />
          <meshStandardMaterial color={i % 2 ? PALETA.folha : PALETA.folhaClara} roughness={0.8} flatShading />
        </mesh>
      );
    })}
  </group>
);

const CORES_LIVROS = [PALETA.copelAzul, PALETA.copelLaranja, PALETA.verde, PALETA.amarelo, PALETA.cadeira, PALETA.moldura];

export const Estante: React.FC<P & { semente?: number }> = ({ posicao, rotacaoY = 0, semente = 3 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    {[0, 1, 2, 3].map((n) => (
      <RoundedBox key={n} args={[1.4, 0.04, 0.35]} radius={0.01} position={[0, 0.02 + n * 0.55, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.5} />
      </RoundedBox>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.7, 0.85, 0]} castShadow>
        <boxGeometry args={[0.04, 1.7, 0.35]} />
        <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.5} />
      </mesh>
    ))}
    {[0, 1, 2].flatMap((n) =>
      Array.from({ length: 5 }, (_, i) => {
        if (aleatorio(semente + n * 10 + i) > 0.75) return null;
        const h = entre(semente + n * 7 + i, 0.25, 0.4);
        return (
          <mesh key={`${n}-${i}`} position={[-0.5 + i * 0.12 + n * 0.05, 0.04 + n * 0.55 + h / 2, 0]} castShadow>
            <boxGeometry args={[0.08, h, 0.24]} />
            <meshStandardMaterial color={CORES_LIVROS[Math.floor(aleatorio(semente + n + i * 3) * CORES_LIVROS.length)]} roughness={0.7} />
          </mesh>
        );
      }),
    )}
  </group>
);

export const Quadro: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[2.2, 1.2, 0.05]} radius={0.03} castShadow>
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[2.1, 1.1]} />
      <meshStandardMaterial color={PALETA.branco} roughness={0.25} />
    </mesh>
    {[[-0.5, 0.25, PALETA.copelAzul, 0.7], [-0.4, 0.05, PALETA.copelLaranja, 0.5], [0.45, -0.2, PALETA.verde, 0.6]].map(([x, y, c, w], i) => (
      <mesh key={i} position={[x as number, y as number, 0.035]}>
        <planeGeometry args={[w as number, 0.05]} />
        <meshBasicMaterial color={c as string} />
      </mesh>
    ))}
  </group>
);

export const Luminaria: React.FC<{ posicao: Vec3; tetoY: number }> = ({ posicao, tetoY }) => {
  const [x, y, z] = posicao;
  return (
    <group>
      <mesh position={[x, (tetoY + y) / 2, z]}>
        <cylinderGeometry args={[0.008, 0.008, tetoY - y, 6]} />
        <meshStandardMaterial color={PALETA.fio} />
      </mesh>
      <mesh position={posicao}>
        <cylinderGeometry args={[0.12, 0.32, 0.25, 20, 1, true]} />
        <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.5} side={2} />
      </mesh>
      <mesh position={[x, y - 0.08, z]}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color={LUZ_INTERNA.luminaria.cor} emissive={LUZ_INTERNA.luminaria.cor} emissiveIntensity={2} />
      </mesh>
      <pointLight position={[x, y - 0.2, z]} color={LUZ_INTERNA.luminaria.cor} intensity={LUZ_INTERNA.luminaria.intensidade} distance={LUZ_INTERNA.luminaria.distancia} decay={2} />
    </group>
  );
};

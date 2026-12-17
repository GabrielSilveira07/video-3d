/** Mobiliário urbano: lixeira, placa de rua e hidrante. Origem no chão. */
import { RoundedBox } from "@react-three/drei";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";

export const Lixeira: React.FC<{ posicao: Vec3 }> = ({ posicao }) => (
  <group position={posicao}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.045, 1.0, 8]} />
      <meshStandardMaterial color={PALETA.concreto} roughness={0.4} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.78, 0.2]} castShadow>
      <cylinderGeometry args={[0.24, 0.2, 0.55, 18]} />
      <meshStandardMaterial color={PALETA.lixeira} roughness={0.5} />
    </mesh>
  </group>
);

export const PlacaRua: React.FC<{ posicao: Vec3; rotacaoY?: number }> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <mesh position={[0, 1.3, 0]} castShadow>
      <cylinderGeometry args={[0.035, 0.035, 2.6, 8]} />
      <meshStandardMaterial color={PALETA.concreto} roughness={0.4} metalness={0.3} />
    </mesh>
    <RoundedBox args={[0.9, 0.25, 0.04]} radius={0.04} position={[0, 2.45, 0]} castShadow>
      <meshStandardMaterial color={PALETA.placaRua} roughness={0.4} />
    </RoundedBox>
    <RoundedBox args={[0.9, 0.25, 0.04]} radius={0.04} position={[0, 2.15, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
      <meshStandardMaterial color={PALETA.placaRua} roughness={0.4} />
    </RoundedBox>
  </group>
);

export const Hidrante: React.FC<{ posicao: Vec3 }> = ({ posicao }) => (
  <group position={posicao}>
    <mesh position={[0, 0.3, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.14, 0.6, 14]} />
      <meshStandardMaterial color={PALETA.hidrante} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.65, 0]} castShadow>
      <sphereGeometry args={[0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={PALETA.hidrante} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 0.4, 10]} />
      <meshStandardMaterial color={PALETA.hidrante} roughness={0.45} />
    </mesh>
  </group>
);

/** Veículos estilizados. Carro de passeio: frente para +X. Origem no chão, no centro. */
import { RoundedBox } from "@react-three/drei";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";

export const Carro: React.FC<{ posicao: Vec3; rotacaoY?: number; cor?: string }> = ({ posicao, rotacaoY = 0, cor = PALETA.carros }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[4, 0.75, 1.75]} radius={0.22} smoothness={4} position={[0, 0.62, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color={cor} roughness={0.35} clearcoat={0.9} clearcoatRoughness={0.15} />
    </RoundedBox>
    <RoundedBox args={[2.1, 0.62, 1.55]} radius={0.22} smoothness={4} position={[-0.25, 1.22, 0]} castShadow>
      <meshPhysicalMaterial color={cor} roughness={0.35} clearcoat={0.9} clearcoatRoughness={0.15} />
    </RoundedBox>
    <RoundedBox args={[2.0, 0.45, 1.58]} radius={0.15} position={[-0.25, 1.25, 0]}>
      <meshStandardMaterial color={PALETA.vidro} roughness={0.1} metalness={0.2} />
    </RoundedBox>
    {[-1.3, 1.3].flatMap((x) =>
      [-0.85, 0.85].map((z) => (
        <group key={`${x}${z}`} position={[x, 0.33, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.33, 0.33, 0.24, 20]} />
            <meshStandardMaterial color={PALETA.pneu} roughness={0.8} />
          </mesh>
          <mesh position={[0, z > 0 ? 0.125 : -0.125, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 16]} />
            <meshStandardMaterial color={PALETA.concreto} metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )),
    )}
    {[-0.6, 0.6].map((z) => (
      <mesh key={z} position={[2.0, 0.72, z]}>
        <sphereGeometry args={[0.1, 12, 8]} />
        <meshStandardMaterial color={PALETA.sol} emissive={PALETA.sol} emissiveIntensity={0.4} />
      </mesh>
    ))}
  </group>
);

/**
 * Fundo de profundidade: prédios distantes, morros em camadas e nuvens em volume.
 * Ficam dentro da névoa: viram silhuetas suaves que dão escala ao cenário.
 */
import { useCurrentFrame } from "remotion";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";

export const Predios: React.FC<{ z: number; de?: number; ate?: number; semente?: number }> = ({ z, de = -40, ate = 40, semente = 50 }) => {
  const lista = [];
  for (let x = de, i = 0; x < ate; i++) {
    const w = entre(semente + i, 4, 8);
    const h = entre(semente + i * 3.1, 7, 16);
    lista.push(
      <mesh key={i} position={[x + w / 2, h / 2, z - entre(semente + i * 1.7, 0, 6)]}>
        <boxGeometry args={[w, h, 5]} />
        <meshStandardMaterial color={PALETA.predio} roughness={1} />
      </mesh>,
    );
    x += w + entre(semente + i * 5.3, 0.5, 3);
  }
  return <group>{lista}</group>;
};

export const Morros: React.FC<{ z: number; cor?: string; altura?: number; semente?: number }> = ({ z, cor = PALETA.morro, altura = 14, semente = 80 }) => (
  <group>
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[-75 + i * 30 + entre(semente + i, -8, 8), 0, z + entre(semente + i * 2, -6, 6)]} scale={[entre(semente + i * 3, 22, 34), altura * entre(semente + i * 4, 0.7, 1.2), 14]}>
        <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={cor} roughness={1} />
      </mesh>
    ))}
  </group>
);

/** Nuvem em volume (esferas agrupadas) com deriva lenta. */
export const Nuvem: React.FC<{ posicao: Vec3; escala?: number; semente: number }> = ({ posicao, escala = 1, semente }) => {
  const f = useCurrentFrame();
  const deriva = (f / 30) * 0.15;
  const n = 4 + Math.floor(aleatorio(semente) * 3);
  return (
    <group position={[posicao[0] + deriva, posicao[1], posicao[2]]} scale={escala}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[(i - n / 2) * 1.3, entre(semente + i, 0, 0.6), entre(semente + i * 2, -0.4, 0.4)]}>
          <sphereGeometry args={[entre(semente + i * 3, 1.0, 1.7), 16, 12]} />
          <meshStandardMaterial color={PALETA.nuvem} roughness={1} emissive={PALETA.nuvem} emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  );
};

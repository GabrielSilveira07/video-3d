/**
 * Vegetação low-poly: árvore redonda, árvore alongada, araucária e arbusto. Balanço leve do vento
 * em função do frame (determinístico). Origem no chão.
 */
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";

export type TipoArvore = "redonda" | "alongada" | "araucaria";

const useVento = (semente: number, forca = 0.025) => {
  const f = useCurrentFrame();
  const fase = aleatorio(semente) * 6.28;
  return [forca * Math.sin(f / 30 * 1.3 + fase), forca * 0.6 * Math.sin(f / 30 * 0.9 + fase * 1.7)] as const;
};

const Copa: React.FC<{ posicao: Vec3; raio: number; cor: string; escala?: Vec3 }> = ({ posicao, raio, cor, escala = [1, 1, 1] }) => (
  <mesh position={posicao} scale={escala} castShadow receiveShadow>
    <icosahedronGeometry args={[raio, 1]} />
    <meshStandardMaterial color={cor} roughness={0.85} flatShading />
  </mesh>
);

const Tronco: React.FC<{ altura: number; raio?: number }> = ({ altura, raio = 0.14 }) => (
  <mesh position={[0, altura / 2, 0]} castShadow receiveShadow>
    <cylinderGeometry args={[raio * 0.7, raio, altura, 7]} />
    <meshStandardMaterial color={PALETA.tronco} roughness={0.9} />
  </mesh>
);

export const Arvore: React.FC<{ posicao: Vec3; tipo?: TipoArvore; escala?: number; semente: number }> = ({
  posicao, tipo = "redonda", escala = 1, semente,
}) => {
  const [vx, vz] = useVento(semente);
  const rot = entre(semente, 0, Math.PI * 2);
  // variação de tom por árvore (matiz e luminosidade), para nenhuma sair igual
  const variar = (c: string, k: number) =>
    "#" + new THREE.Color(c).offsetHSL(entre(semente + k, -0.025, 0.025), entre(semente + k * 2, -0.08, 0.08), entre(semente + k * 3, -0.06, 0.05)).getHexString();
  const tom = variar(aleatorio(semente + 2) > 0.5 ? PALETA.folha : PALETA.folhaClara, 11);
  const outro = variar(aleatorio(semente + 2) > 0.5 ? PALETA.folhaClara : PALETA.folha, 13);
  return (
    <group position={posicao} scale={escala} rotation={[0, rot, 0]}>
      {tipo === "redonda" && (
        <>
          <Tronco altura={2} />
          <group rotation={[vx, 0, vz]} position={[0, 1.6, 0]}>
            <Copa posicao={[0, 1.1, 0]} raio={1.15} cor={tom} />
            <Copa posicao={[0.55, 1.5, 0.2]} raio={0.75} cor={outro} />
            <Copa posicao={[-0.5, 1.35, -0.25]} raio={0.7} cor={tom} />
          </group>
        </>
      )}
      {tipo === "alongada" && (
        <>
          <Tronco altura={1.6} raio={0.11} />
          <group rotation={[vx, 0, vz]} position={[0, 1.3, 0]}>
            <Copa posicao={[0, 1.4, 0]} raio={0.85} cor={tom} escala={[1, 1.9, 1]} />
          </group>
        </>
      )}
      {tipo === "araucaria" && (
        <>
          <Tronco altura={6.5} raio={0.16} />
          <group rotation={[vx * 0.5, 0, vz * 0.5]} position={[0, 6.2, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, 0.45 * i, 0]} castShadow>
                <cylinderGeometry args={[1.9 - i * 0.45, 1.7 - i * 0.45, 0.35, 9]} />
                <meshStandardMaterial color={i === 2 ? PALETA.folhaClara : PALETA.folha} roughness={0.85} flatShading />
              </mesh>
            ))}
          </group>
        </>
      )}
    </group>
  );
};

export const Arbusto: React.FC<{ posicao: Vec3; escala?: number; semente: number }> = ({ posicao, escala = 1, semente }) => (
  <group position={posicao} scale={escala} rotation={[0, entre(semente, 0, 6.28), 0]}>
    <Copa posicao={[0, 0.35, 0]} raio={0.5} cor={PALETA.folha} escala={[1.2, 0.8, 1]} />
    <Copa posicao={[0.4, 0.3, 0.1]} raio={0.35} cor={PALETA.folhaClara} />
  </group>
);

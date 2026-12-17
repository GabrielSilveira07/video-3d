/**
 * Carrega um GLB de public/models/ (gerado pelos scripts Blender) com sombras ligadas.
 * Cada instância é um clone: dá para repetir o mesmo modelo várias vezes na cena.
 */
import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";

export type Vec3 = [number, number, number];

export const urlModelo = (nome: string) => staticFile(`models/${nome}.glb`);

/** Clona a cena do GLB e liga sombra em todas as malhas. */
export const useModelo = (nome: string): THREE.Object3D => {
  const { scene } = useGLTF(urlModelo(nome));
  return useMemo(() => {
    const copia = scene.clone(true);
    copia.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    return copia;
  }, [scene]);
};

export const Modelo: React.FC<{
  nome: string;
  posicao?: Vec3;
  rotacaoY?: number;
  escala?: number;
}> = ({ nome, posicao = [0, 0, 0], rotacaoY = 0, escala = 1 }) => {
  const objeto = useModelo(nome);
  return <primitive object={objeto} position={posicao} rotation={[0, rotacaoY, 0]} scale={escala} />;
};

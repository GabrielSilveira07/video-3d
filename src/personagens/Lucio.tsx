/**
 * Lúcio (mascote Copel) em Three.js: modelo articulado + rosto trocável por expressão.
 * - pose: partes animadas (ver src/movimentos/poses.ts)
 * - expressao: id/nome do catálogo (ver src/rostos/expressoes.json)
 */
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { PARTES, type Parte, type Pose } from "../movimentos/poses";
import { EXPRESSOES, indiceExpressao } from "../rostos/expressoes";
import { useModelo, type Vec3 } from "./Modelo";

const NO_GLB: Record<Parte, string> = {
  raiz: "lucio",
  tronco: "tronco",
  cabeca: "cabeca",
  braco_esq: "braco_esq",
  braco_dir: "braco_dir",
  perna_esq: "perna_esq",
  perna_dir: "perna_dir",
};

type Repouso = { pos: THREE.Vector3; rot: THREE.Euler; escala: THREE.Vector3 };

export const Lucio: React.FC<{
  pose?: Pose;
  expressao?: string;
  posicao?: Vec3;
  rotacaoY?: number;
  escala?: number;
}> = ({ pose = {}, expressao = "neutro", posicao = [0, 0, 0], rotacaoY = 0, escala = 1 }) => {
  const objeto = useModelo("lucio");
  const texturas = useTexture(EXPRESSOES.map((e) => staticFile(e.arquivo)));

  const { nos, repouso, rosto } = useMemo(() => {
    const nos = {} as Record<Parte, THREE.Object3D>;
    const repouso = {} as Record<Parte, Repouso>;
    for (const p of PARTES) {
      const no = objeto.getObjectByName(NO_GLB[p]);
      if (!no) throw new Error(`lucio.glb sem o nó "${NO_GLB[p]}" (rode scripts/build_lucio.py)`);
      nos[p] = no;
      repouso[p] = { pos: no.position.clone(), rot: no.rotation.clone(), escala: no.scale.clone() };
    }
    // Material do rosto clonado por instância: cada Lúcio pode ter sua expressão
    let rosto: THREE.MeshStandardMaterial | null = null;
    objeto.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && (m.material as THREE.Material).name === "rosto") {
        rosto = (m.material as THREE.MeshStandardMaterial).clone();
        rosto.transparent = true;
        rosto.depthWrite = false;
        rosto.polygonOffset = true;
        rosto.polygonOffsetFactor = -2;
        m.material = rosto;
        m.renderOrder = 1;
      }
    });
    if (!rosto) throw new Error('lucio.glb sem material "rosto"');
    return { nos, repouso, rosto: rosto as THREE.MeshStandardMaterial };
  }, [objeto]);

  useMemo(() => {
    for (const t of texturas) {
      t.flipY = false; // convenção de UV do glTF
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
    }
  }, [texturas]);

  const indice = indiceExpressao(expressao);

  useLayoutEffect(() => {
    if (rosto.map !== texturas[indice]) {
      const primeira = rosto.map === null;
      rosto.map = texturas[indice];
      if (primeira) rosto.needsUpdate = true;
    }
    for (const p of PARTES) {
      const no = nos[p];
      const r = repouso[p];
      const t = pose[p] ?? {};
      no.position.set(r.pos.x + (t.pos?.[0] ?? 0), r.pos.y + (t.pos?.[1] ?? 0), r.pos.z + (t.pos?.[2] ?? 0));
      no.rotation.set(r.rot.x + (t.rot?.[0] ?? 0), r.rot.y + (t.rot?.[1] ?? 0), r.rot.z + (t.rot?.[2] ?? 0));
      no.scale.set(r.escala.x * (t.escala?.[0] ?? 1), r.escala.y * (t.escala?.[1] ?? 1), r.escala.z * (t.escala?.[2] ?? 1));
    }
  });

  return <primitive object={objeto} position={posicao} rotation={[0, rotacaoY, 0]} scale={escala} />;
};

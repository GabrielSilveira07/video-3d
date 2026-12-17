/**
 * Tufos de grama 3D (instanciados) ao longo de uma linha: quebram a borda reta entre calçada/estrada
 * e o gramado. Posições determinísticas por semente. `altura` maior = capim alto (rural).
 */
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETA } from "../../estilo/tema";
import { aleatorio, entre } from "../aleatorio";

export const Tufos: React.FC<{
  x0: number; x1: number; z: number; faixa?: number; densidade?: number; altura?: number; semente?: number; y?: number;
}> = ({ x0, x1, z, faixa = 0.35, densidade = 3, altura = 0.22, semente = 1, y = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = Math.floor((x1 - x0) * densidade);
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.035, 1, 3, 1);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const cor = new THREE.Color();
    const base = new THREE.Color(PALETA.folha);
    const claro = new THREE.Color(PALETA.folhaClara);
    for (let i = 0; i < n * 7; i++) {
      const t = Math.floor(i / 7);
      const px = x0 + (t + aleatorio(semente + t)) / densidade + entre(semente + i, -0.08, 0.08);
      const tz = entre(semente + t * 1.3, -faixa, faixa);
      const pz = z + tz + entre(semente + i * 1.7, -0.07, 0.07);
      const h = altura * entre(semente + i * 2.3, 0.6, 1.3);
      e.set(entre(semente + i * 3.1, -0.45, 0.45), entre(semente + i, 0, 6.28), entre(semente + i * 4.3, -0.45, 0.45));
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(px, y, pz), q, new THREE.Vector3(1, h, 1));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, cor.copy(base).lerp(claro, aleatorio(semente + i * 5.9)));
    }
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [n, x0, z, faixa, densidade, altura, semente, y]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, n * 7]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.85} flatShading />
    </instancedMesh>
  );
};

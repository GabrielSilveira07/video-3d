/** Fio com flecha (catenária aproximada por parábola) entre dois pontos. */
import { useMemo } from "react";
import * as THREE from "three";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";

export const Fio: React.FC<{ a: Vec3; b: Vec3; flecha?: number; espessura?: number }> = ({
  a, b, flecha = 0.35, espessura = 0.018,
}) => {
  const geometria = useMemo(() => {
    const pa = new THREE.Vector3(...a);
    const pb = new THREE.Vector3(...b);
    const pontos = Array.from({ length: 16 }, (_, i) => {
      const t = i / 15;
      const p = pa.clone().lerp(pb, t);
      p.y -= flecha * 4 * t * (1 - t);
      return p;
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 32, espessura, 5, false);
  }, [a, b, flecha, espessura]);
  return (
    <mesh geometry={geometria} castShadow>
      <meshStandardMaterial color={PALETA.fio} roughness={0.6} />
    </mesh>
  );
};

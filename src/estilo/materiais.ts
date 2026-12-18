/**
 * Acabamento dos materiais vindos dos GLBs, por nome de material (definido nos scripts Blender).
 * O GLB traz cor/forma; aqui entra o "toque": brilho de verniz no capacete, tecido no macacão,
 * borracha na bota. Convertidos para MeshPhysicalMaterial (clearcoat/sheen).
 */
import * as THREE from "three";

type Acabamento = {
  rugosidade?: number;
  verniz?: number; // clearcoat 0-1
  vernizRugosidade?: number;
  tecido?: number; // sheen 0-1 (brilho aveludado na borda)
  tecidoCor?: string;
  emissivo?: number; // fração da própria cor
};

export const ACABAMENTOS: Record<string, Acabamento> = {
  capacete: { rugosidade: 0.38, verniz: 0.8, vernizRugosidade: 0.18 },
  logo: { rugosidade: 0.4, verniz: 0.6, vernizRugosidade: 0.2 },
  macacao: { rugosidade: 0.88, tecido: 0.45, tecidoCor: "#9cc4ff" },
  uniforme: { rugosidade: 0.88, tecido: 0.45, tecidoCor: "#9cc4ff" },
  sola: { rugosidade: 0.8 },
  camiseta: { rugosidade: 0.9, tecido: 0.6, tecidoCor: "#ffffff" },
  refletivo: { rugosidade: 0.35, emissivo: 0.25 },
  luva: { rugosidade: 0.75, tecido: 0.5, tecidoCor: "#ffffff" },
  punho: { rugosidade: 0.6 },
  bota: { rugosidade: 0.42, verniz: 0.35, vernizRugosidade: 0.35 },
  preto: { rugosidade: 0.35, verniz: 0.3 },
  pele_lucio: { rugosidade: 0.62 },
  lente: { rugosidade: 0.04, verniz: 1, vernizRugosidade: 0.02 },
};

/** Converte para físico aplicando o acabamento; materiais sem entrada passam intactos. */
export const acabar = (m: THREE.Material): THREE.Material => {
  const a = ACABAMENTOS[m.name];
  if (!a || !(m instanceof THREE.MeshStandardMaterial)) return m;
  const f = new THREE.MeshPhysicalMaterial();
  THREE.MeshStandardMaterial.prototype.copy.call(f, m);
  f.name = m.name;
  if (a.rugosidade !== undefined) f.roughness = a.rugosidade;
  f.clearcoat = a.verniz ?? 0;
  f.clearcoatRoughness = a.vernizRugosidade ?? 0.3;
  f.sheen = a.tecido ?? 0;
  f.sheenColor = new THREE.Color(a.tecidoCor ?? "#ffffff");
  f.sheenRoughness = 0.55;
  if (a.emissivo) {
    f.emissive = m.color.clone();
    f.emissiveIntensity = a.emissivo;
  }
  return f;
};

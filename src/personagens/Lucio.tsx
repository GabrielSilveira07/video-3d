/**
 * Lúcio (mascote Copel) em Three.js: modelo articulado + rosto trocável por expressão.
 * - pose: partes animadas (ver src/movimentos/poses.ts)
 * - expressao: id/nome do catálogo (ver src/rostos/expressoes.json) — define olhos e sobrancelhas
 * - boca: expressão de onde vem só a boca (lip flap); sem ela, a boca vem da própria expressão.
 * O rosto é composto no shader: metade de cima de `expressao`, metade de baixo de `boca`,
 * assim a fala nunca troca os olhos (sem "piscar" de rosto inteiro a cada sílaba).
 */
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { PARTES, type Parte, type Pose } from "../movimentos/poses";
import { CAMADA_NEUTRA, type EstadoRosto } from "../rostos/animacao";
import { EXPRESSOES, indiceExpressao } from "../rostos/expressoes";
import { useModelo, type Vec3 } from "./Modelo";

const NO_GLB: Record<Parte, string> = {
  raiz: "lucio",
  tronco: "tronco",
  cabeca: "cabeca",
  braco_esq: "braco_esq",
  braco_dir: "braco_dir",
  antebraco_esq: "antebraco_esq",
  antebraco_dir: "antebraco_dir",
  perna_esq: "perna_esq",
  perna_dir: "perna_dir",
};

/** Linha (em UV do decal, 0 = topo) que separa olhos/sobrancelhas da boca no kit de expressões. */
const CORTE_BOCA = 0.645;

type Repouso = { pos: THREE.Vector3; rot: THREE.Euler; escala: THREE.Vector3 };

export const Lucio: React.FC<{
  pose?: Pose;
  expressao?: string;
  boca?: string | null;
  rosto?: EstadoRosto; // estado completo (rostoNoQuadro): substitui expressao/boca
  posicao?: Vec3;
  rotacaoY?: number;
  escala?: number;
  modelo?: string; // GLB em public/models (padrão "lucio"; "lucio_max" é experimental)
}> = ({ pose = {}, expressao = "neutro", boca = null, rosto: estado, posicao = [0, 0, 0], rotacaoY = 0, escala = 1, modelo = "lucio" }) => {
  const objeto = useModelo(modelo);
  const texturas = useTexture(EXPRESSOES.map((e) => staticFile(e.arquivo)));

  const { nos, repouso, rosto, mapBoca, tCima, tBaixo } = useMemo(() => {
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
    const mapBoca = { value: null as THREE.Texture | null };
    const tCima = { value: new THREE.Vector4(0, 0, 1, 1) };
    const tBaixo = { value: new THREE.Vector4(0, 0, 1, 1) };
    objeto.traverse((o) => {
      const m = o as THREE.Mesh;
      // Lente dos óculos desenha depois do rosto (ambos transparentes)
      if (m.isMesh && (m.material as THREE.Material).name === "lente") m.renderOrder = 2;
      if (m.isMesh && (m.material as THREE.Material).name === "rosto") {
        rosto = (m.material as THREE.MeshStandardMaterial).clone();
        rosto.transparent = true;
        rosto.depthWrite = false;
        rosto.polygonOffset = true;
        rosto.polygonOffsetFactor = -2;
        rosto.onBeforeCompile = (shader) => {
          shader.uniforms.mapBoca = mapBoca;
          shader.uniforms.tCima = tCima;
          shader.uniforms.tBaixo = tBaixo;
          shader.fragmentShader = shader.fragmentShader
            .replace("void main() {", "uniform sampler2D mapBoca;\nuniform vec4 tCima;\nuniform vec4 tBaixo;\nvoid main() {")
            .replace(
              "#include <map_fragment>",
              `#ifdef USE_MAP
                // micro-movimento: cada camada desloca/escala em torno do seu centro (olhos / boca)
                vec2 cC = vec2(0.5, 0.45), cB = vec2(0.5, 0.80);
                vec4 corCima = texture2D(map, (vMapUv - cC - tCima.xy) / tCima.zw + cC);
                vec4 corBaixo = texture2D(mapBoca, (vMapUv - cB - tBaixo.xy) / tBaixo.zw + cB);
                float k = smoothstep(${(CORTE_BOCA - 0.02).toFixed(3)}, ${(CORTE_BOCA + 0.02).toFixed(3)}, vMapUv.y);
                diffuseColor *= mix(corCima, corBaixo, k);
              #endif`,
            );
        };
        m.material = rosto;
        m.renderOrder = 1;
      }
    });
    if (!rosto) throw new Error('lucio.glb sem material "rosto"');
    return { nos, repouso, rosto: rosto as THREE.MeshStandardMaterial, mapBoca, tCima, tBaixo };
  }, [objeto]);

  useMemo(() => {
    for (const t of texturas) {
      t.flipY = false; // convenção de UV do glTF
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
    }
  }, [texturas]);

  const indice = indiceExpressao(estado?.olhos ?? expressao);
  const indiceBoca = estado ? indiceExpressao(estado.boca) : boca ? indiceExpressao(boca) : indice;
  const cima = estado?.cima ?? CAMADA_NEUTRA;
  const baixo = estado?.baixo ?? CAMADA_NEUTRA;

  useLayoutEffect(() => {
    if (rosto.map !== texturas[indice]) {
      const primeira = rosto.map === null;
      rosto.map = texturas[indice];
      if (primeira) rosto.needsUpdate = true;
    }
    mapBoca.value = texturas[indiceBoca];
    tCima.value.set(cima.x, cima.y, cima.sx, cima.sy);
    tBaixo.value.set(baixo.x, baixo.y, baixo.sx, baixo.sy);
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

/**
 * PRESET RURAL: estradinha de chão batido em terra vermelha, pasto cercado, casa de sítio, galpão, rede rural em poste de
 * madeira, araucárias e morros em camadas. Estrada ao longo de X (z -2,3 a 1,1); personagem no acostamento.
 */
import { useMemo } from "react";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";
import { Casa, pontoRamal } from "../pecas/Casa";
import { Morros, Nuvem } from "../pecas/Fundo";
import { Cerca, Galpao, Pedra, Porteira, RedeRural, TorreCaixa, Vaca } from "../pecas/Rural";
import { Tufos } from "../pecas/Tufos";
import { Arbusto, Arvore, type TipoArvore } from "../pecas/Vegetacao";
import { texturaGramado, texturaTerra } from "../texturas";

const CASA_SITIO = { x: -5, z: -13, largura: 6, profundidade: 7 };
const POSTES_X = [-26, -10, 6, 22];
const Z_REDE = -3.8; // atrás da cerca

export const PONTOS_RURAL = {
  acostamento: [0, 0, 1.8], // gramado na beira da estrada, estrada logo atrás
  estrada: [0.7, 0, -0.6],
  cerca: [1.5, 0, -2.6],
  casa: [CASA_SITIO.x + 1.2, 0, CASA_SITIO.z + 5],
  galpao: [8, 0, -10],
} satisfies Record<string, Vec3>;

export const Rural: React.FC<{ semente?: number }> = ({ semente = 1 }) => {
  const pasto = useMemo(() => texturaGramado(PALETA.pasto, PALETA.gramadoEscuro), []);
  const terra = useMemo(() => {
    const t = texturaTerra(PALETA.terra, PALETA.terraEscura);
    t.repeat.set(12, 1);
    return t;
  }, []);
  const arvores = useMemo(() => {
    const lista: { p: Vec3; tipo: TipoArvore; escala: number; s: number }[] = [];
    for (let i = 0; i < 44; i++) {
      const x = entre(semente + i * 17, -40, 40);
      const z = entre(semente + i * 19, -32, -8);
      if (Math.hypot(x - CASA_SITIO.x, z - CASA_SITIO.z) < 6 || Math.hypot(x - 8, z - 16) < 7) continue;
      // mata de araucária mais densa ao fundo
      const tipo: TipoArvore = z < -18 || aleatorio(semente + i * 11) > 0.45 ? "araucaria" : "redonda";
      lista.push({ p: [x, 0, z], tipo, escala: entre(semente + i * 23, 0.9, 1.4), s: semente + i });
    }
    return lista;
  }, [semente]);
  const [px, py, pz] = pontoRamal(CASA_SITIO.largura, CASA_SITIO.profundidade);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]} receiveShadow>
        <planeGeometry args={[140, 90]} />
        <meshLambertMaterial map={pasto} />
      </mesh>
      {/* estradinha de chão batido (terra vermelha), com faixa de grama entre as trilhas dos pneus */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.6]} receiveShadow>
        <planeGeometry args={[140, 3.4]} />
        <meshLambertMaterial map={terra} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.6]} receiveShadow>
        <planeGeometry args={[140, 0.4]} />
        <meshLambertMaterial map={pasto} transparent opacity={0.7} />
      </mesh>
      <Cerca x0={-40} x1={-6.4} z={-2.8} />
      <Porteira posicao={[-4.9, 0, -2.8]} />
      <Cerca x0={-3.4} x1={40} z={-2.8} />
      {/* bordas irregulares da estrada e capim alto junto da cerca */}
      <Tufos x0={-45} x1={45} z={1.15} faixa={0.18} densidade={3} altura={0.28} semente={semente + 400} />
      <Tufos x0={-45} x1={45} z={-2.35} faixa={0.18} densidade={3} altura={0.28} semente={semente + 410} />
      <Tufos x0={-40} x1={40} z={-3.1} faixa={0.3} densidade={2.5} altura={0.55} semente={semente + 420} />
      {[[2.6, 1.6], [-7.5, 1.9], [11, 1.5], [6, -3.4]].map(([x, z], i) => <Pedra key={i} posicao={[x, 0.08, z]} escala={0.7 + i * 0.15} semente={semente + 500 + i} />)}
      {[[14, -11, 0.6], [17.5, -13, 2.4], [-16, -12, -0.4], [21, -9, 3.6]].map(([x, z, r], i) => <Vaca key={i} posicao={[x, 0, z]} rotacaoY={r} semente={semente + 600 + i} />)}
      <TorreCaixa posicao={[CASA_SITIO.x - 5, 0, CASA_SITIO.z - 1]} />

      <Casa posicao={[CASA_SITIO.x, 0, CASA_SITIO.z]} semente={semente * 7 + 2} largura={CASA_SITIO.largura} profundidade={CASA_SITIO.profundidade} />
      <Galpao posicao={[8, 0, -16]} rotacaoY={-0.2} />
      <RedeRural postesX={POSTES_X} z={Z_REDE} ramais={[{ deX: -10, para: [CASA_SITIO.x + px, py, CASA_SITIO.z + pz] }]} />

      {arvores.map((a) => <Arvore key={a.s} posicao={a.p} tipo={a.tipo} escala={a.escala} semente={a.s} />)}
      {[-12, -3.5, 4, 13].map((x, i) => <Arbusto key={x} posicao={[x, 0, -3.4]} escala={0.9} semente={semente + 70 + i} />)}

      <Morros z={-34} cor={PALETA.morro} altura={9} semente={semente + 80} />
      <Morros z={-26} cor={PALETA.pasto} altura={5} semente={semente + 90} />
      {[[-16, 18, -40], [10, 22, -46], [28, 16, -36]].map((p, i) => <Nuvem key={i} posicao={p as Vec3} escala={1.4} semente={semente + 200 + i} />)}
    </group>
  );
};

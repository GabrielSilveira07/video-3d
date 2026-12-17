/**
 * PRESET URBANO: rua de bairro residencial com rede de distribuição.
 * Layout (metros, +Z = câmera): calçada principal y=0 de z -2.4 a 1.3 (personagem na origem),
 * rua de z 1.3 a 8.8, lotes com casas atrás (z < -2.4), prédios na névoa ao fundo.
 * Use PONTOS_URBANO para posicionar personagens e câmera. `semente` varia cores e vegetação.
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import { CASAS_CORES, PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";
import { Casa, pontoRamal } from "../pecas/Casa";
import { Predios, Nuvem } from "../pecas/Fundo";
import { Hidrante, Lixeira, PlacaRua } from "../pecas/Mobiliario";
import { RedeEletrica } from "../pecas/RedeEletrica";
import { Tufos } from "../pecas/Tufos";
import { Carro } from "../pecas/Veiculos";
import { Rua } from "../pecas/Rua";
import { Arbusto, Arvore, type TipoArvore } from "../pecas/Vegetacao";
import { texturaGramado } from "../texturas";

const Z_MEIO_FIO = 1.3;
const Z_LOTE = -2.4;
const Z_POSTES = 0.95;
const POSTES_X = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
const CASA = { largura: 6, profundidade: 7, z: Z_LOTE - 4.5 - 3.5 }; // quintal de 4,5 m: profundidade e desfoque
const CASAS_X = [-16, -8, 0, 8, 16];

/** Pontos de cena nomeados (posição dos pés). */
export const PONTOS_URBANO = {
  calcada: [0, 0, 0],
  pe_do_poste: [2.7, 0, 0.5],
  transformador: [3.5, 5.2, Z_POSTES],
  portao: [0, 0, Z_LOTE + 0.4],
  frente_casa: [CASAS_X[2] + 1.2, 0, CASA.z + CASA.profundidade / 2 + 0.8],
  rua: [0, -0.15, 4.5],
  outro_lado: [0, 0, 10],
} satisfies Record<string, Vec3>;

const Muro: React.FC<{ x: number; largura: number }> = ({ x, largura }) => {
  const ladoPortao = 1.3; // vão do portão
  const pedaco = (largura - ladoPortao) / 2;
  return (
    <group position={[x, 0, Z_LOTE]}>
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[pedaco, 0.85, 0.18]} radius={0.04} position={[s * (ladoPortao / 2 + pedaco / 2), 0.425, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETA.muro} roughness={0.9} />
        </RoundedBox>
      ))}
      {/* portão de grade */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[ladoPortao, 0.05, 0.05]} />
          <meshStandardMaterial color={PALETA.grade} metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[ladoPortao, 0.05, 0.05]} />
          <meshStandardMaterial color={PALETA.grade} metalness={0.4} roughness={0.4} />
        </mesh>
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} position={[-ladoPortao / 2 + 0.06 + i * ((ladoPortao - 0.12) / 10), 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.98, 5]} />
            <meshStandardMaterial color={PALETA.grade} metalness={0.4} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const Urbano: React.FC<{ semente?: number }> = ({ semente = 1 }) => {
  const gramado = useMemo(() => texturaGramado(PALETA.gramado, PALETA.gramadoEscuro), []);
  const arvores = useMemo(() => {
    const lista: { p: Vec3; tipo: TipoArvore; escala: number; s: number }[] = [];
    // entre as casas e nos fundos dos lotes
    CASAS_X.slice(0, -1).forEach((x, i) => {
      lista.push({ p: [x + 4 + entre(semente + i, -0.3, 0.3), 0, CASA.z + entre(semente + i * 2, -2, 2)], tipo: aleatorio(semente + i * 5) > 0.5 ? "alongada" : "redonda", escala: entre(semente + i * 7, 0.9, 1.3), s: semente + i });
    });
    for (let i = 0; i < 14; i++) {
      const tipo: TipoArvore = aleatorio(semente + i * 11) > 0.85 ? "araucaria" : aleatorio(semente + i * 13) > 0.5 ? "redonda" : "alongada";
      lista.push({ p: [entre(semente + i * 17, -32, 32), 0, entre(semente + i * 19, -30, -20)], tipo, escala: entre(semente + i * 23, 0.9, 1.5), s: semente + 40 + i });
    }
    // árvores de calçada (afastadas do personagem)
    [-7, 7.2, -13.5, 13.8].forEach((x, i) => lista.push({ p: [x, 0, 0.55], tipo: "redonda", escala: 0.85, s: semente + 90 + i }));
    return lista;
  }, [semente]);

  const ramais = CASAS_X.map((x) => {
    const [px, py, pz] = pontoRamal(CASA.largura, CASA.profundidade);
    const deX = POSTES_X.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    return { deX, para: [x + px, py, CASA.z + pz] as Vec3 };
  });

  return (
    <group>
      {/* base de gramado (lotes e entorno) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, (Z_LOTE - 60) / 2]} receiveShadow>
        <planeGeometry args={[120, 60 + Z_LOTE]} />
        <meshLambertMaterial map={gramado} />
      </mesh>
      <Rua zMeioFio={Z_MEIO_FIO} zFundoCalcada={Z_LOTE} />
      {/* gramado do outro lado da rua */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 27]} receiveShadow>
        <planeGeometry args={[120, 29]} />
        <meshLambertMaterial map={gramado} />
      </mesh>

      {CASAS_X.map((x, i) => (
        <group key={x}>
          <Casa posicao={[x, 0, CASA.z]} semente={semente * 10 + i} largura={CASA.largura} profundidade={CASA.profundidade} />
          <Muro x={x} largura={CASA.largura + 1.6} />
          <Arbusto posicao={[x - 2.6, 0, Z_LOTE - 0.7]} semente={semente + i * 3} />
          <Arbusto posicao={[x + 2.5, 0, Z_LOTE - 0.8]} escala={0.8} semente={semente + i * 3 + 1} />
        </group>
      ))}

      <RedeEletrica postesX={POSTES_X} z={Z_POSTES} transformadorEm={3.5} ramais={ramais} />

      {arvores.map((a) => <Arvore key={a.s} posicao={a.p} tipo={a.tipo} escala={a.escala} semente={a.s} />)}

      {/* borda viva: tufos entre muro e calçada e no gramado do outro lado */}
      <Tufos x0={-40} x1={40} z={Z_LOTE - 0.25} faixa={0.12} densidade={2.5} semente={semente + 300} />
      <Tufos x0={-40} x1={40} z={Z_MEIO_FIO + 7.5 + 3.4} faixa={0.2} densidade={2} semente={semente + 310} />
      <Carro posicao={[-9.5, -0.15, Z_MEIO_FIO + 1.25]} />
      <Carro posicao={[14, -0.15, Z_MEIO_FIO + 6.2]} rotacaoY={Math.PI} cor={CASAS_CORES.telhados[2]} />

      <Lixeira posicao={[-1.9, 0, 0.9]} />
      <Hidrante posicao={[-5.2, 0, 0.95]} />
      <PlacaRua posicao={[5.6, 0, 0.95]} rotacaoY={0.3} />

      <Predios z={-30} semente={semente + 60} />
      {[[-18, 19, -42], [6, 23, -50], [26, 17, -38], [-4, 15, -34]].map((p, i) => (
        <Nuvem key={i} posicao={p as Vec3} escala={1.4} semente={semente + 200 + i} />
      ))}
    </group>
  );
};

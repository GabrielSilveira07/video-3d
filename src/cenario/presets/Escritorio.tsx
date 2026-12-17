/**
 * PRESET ESCRITÓRIO: sala com janela lateral (luz principal, faz mancha de sol no piso), mesas com
 * monitores, cadeiras, plantas, estante, quadro e luminárias pendentes. Usar com <Cena3D clima="interno">.
 * Sala: x -6..6, z -7..11 (a câmera fica dentro), pé-direito 3,2 m. Personagem na origem (área livre em frente à mesa principal).
 */
import { useMemo } from "react";
import { PALETA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { Predios } from "../pecas/Fundo";
import { Arvore } from "../pecas/Vegetacao";
import { Cadeira, Caneca, type ConteudoTela, Estante, Luminaria, MESA, Mesa, Monitor, Papeis, Persiana, Planta, Quadro, QuadroArte } from "../pecas/Escritorio";
import { compartilhada, texturaPiso, texturaReboco } from "../texturas";

const SALA = { x0: -6, x1: 6, z0: -7, z1: 11, altura: 3.2 } as const; // fundo longo para a câmera ficar sempre dentro
const JANELA = { z0: -5.5, z1: 0.5, y0: 0.9, y1: 2.7 } as const; // vão na parede esquerda (x = -6)

export const PONTOS_ESCRITORIO = {
  centro: [0, 0, 0],
  mesa: [0, 0, -1.6],
  monitor: [0.35, MESA.altura + 0.42, -1.75],
  atras_mesa: [0, 0, -2.4],
  janela: [-4.8, 0, -2.5],
} satisfies Record<string, Vec3>;

const Parede: React.FC<{ pos: Vec3; tam: [number, number, number]; cor?: string; sombra?: boolean; brilho?: number }> = ({ pos, tam, cor = PALETA.paredeInterna, sombra = true, brilho = 0 }) => (
  <mesh position={pos} castShadow={sombra} receiveShadow>
    <boxGeometry args={tam} />
    <meshStandardMaterial color={cor} map={compartilhada("reboco", texturaReboco)} roughness={0.92} emissive={cor} emissiveIntensity={brilho} />
  </mesh>
);

const PostoTrabalho: React.FC<{ posicao: Vec3; rotacaoY?: number; acesa?: boolean; conteudo?: ConteudoTela; caneca?: string }> = ({ posicao, rotacaoY = 0, acesa, conteudo, caneca }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <Mesa posicao={[0, 0, 0]} />
    <Monitor posicao={[0.35, MESA.altura + 0.025, -0.15]} acesa={acesa} conteudo={conteudo} />
    <Papeis posicao={[-0.45, MESA.altura + 0.025, 0.05]} semente={posicao[0] + posicao[2]} />
    <Caneca posicao={[-0.15, MESA.altura + 0.025, 0.2]} cor={caneca} />
    <Cadeira posicao={[0.1, 0, -0.75]} rotacaoY={0} />
  </group>
);

export const Escritorio: React.FC = () => {
  const piso = useMemo(() => texturaPiso(PALETA.piso, PALETA.pisoEscuro), []);
  const { x0, x1, z0, z1, altura } = SALA;
  const W = x1 - x0;
  const D = z1 - z0;
  const e = 0.2; // espessura
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (z0 + z1) / 2]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshLambertMaterial map={piso} />
      </mesh>
      {/* teto (não projeta sombra, para a janela iluminar) */}
      <Parede pos={[0, altura + e / 2, (z0 + z1) / 2]} tam={[W + 2 * e, e, D]} sombra={false} brilho={0.55} />
      {/* fundo e direita */}
      <Parede pos={[0, altura / 2, z0 - e / 2]} tam={[W + 2 * e, altura, e]} />
      <Parede pos={[x1 + e / 2, altura / 2, (z0 + z1) / 2]} tam={[e, altura, D]} cor={PALETA.paredeDestaque} />
      {/* esquerda com vão de janela */}
      <Parede pos={[x0 - e / 2, JANELA.y0 / 2, (z0 + z1) / 2]} tam={[e, JANELA.y0, D]} />
      <Parede pos={[x0 - e / 2, (altura + JANELA.y1) / 2, (z0 + z1) / 2]} tam={[e, altura - JANELA.y1, D]} />
      <Parede pos={[x0 - e / 2, (JANELA.y0 + JANELA.y1) / 2, (z0 + JANELA.z0) / 2]} tam={[e, JANELA.y1 - JANELA.y0, JANELA.z0 - z0]} />
      <Parede pos={[x0 - e / 2, (JANELA.y0 + JANELA.y1) / 2, (JANELA.z1 + z1) / 2]} tam={[e, JANELA.y1 - JANELA.y0, z1 - JANELA.z1]} />
      {/* caixilhos da janela */}
      {[JANELA.z0, -3.5, -1.5, JANELA.z1].map((z) => (
        <mesh key={z} position={[x0, (JANELA.y0 + JANELA.y1) / 2, z]} castShadow>
          <boxGeometry args={[0.08, JANELA.y1 - JANELA.y0, 0.07]} />
          <meshStandardMaterial color={PALETA.moldura} />
        </mesh>
      ))}
      {/* rodapé */}
      <mesh position={[0, 0.05, z0 + 0.01]}>
        <boxGeometry args={[W, 0.1, 0.02]} />
        <meshStandardMaterial color={PALETA.pernaMesa} />
      </mesh>

      {/* mobiliário */}
      <PostoTrabalho posicao={[0, 0, -1.6]} conteudo="painel" />
      <PostoTrabalho posicao={[-2.6, 0, -4.4]} conteudo="mapa" caneca={PALETA.copelAzul} />
      <PostoTrabalho posicao={[2.6, 0, -4.4]} conteudo="planilha" caneca={PALETA.branco} />
      <Persiana x={x0 + 0.12} z0={JANELA.z0} z1={JANELA.z1} y0={JANELA.y0 + 0.5} y1={JANELA.y1} />
      <QuadroArte posicao={[x1 - 0.03, 1.7, -3.2]} rotacaoY={-Math.PI / 2} semente={2} />
      <QuadroArte posicao={[x1 - 0.03, 1.6, -1.6]} rotacaoY={-Math.PI / 2} largura={0.6} altura={0.8} semente={5} />
      <QuadroArte posicao={[2.2, 1.8, z0 + 0.03]} largura={0.7} altura={0.5} semente={8} />
      <Quadro posicao={[-1.2, 1.7, z0 + 0.04]} />
      <Estante posicao={[3.6, 0, z0 + 0.25]} />
      <Planta posicao={[-5.3, 0, -6.3]} escala={1.3} semente={1} />
      <Planta posicao={[5.3, 0, -2]} escala={1.1} semente={2} />
      <Planta posicao={[1.6, 0, z0 + 0.35]} escala={0.9} semente={3} />
      {[[0, -1.6], [-2.6, -4.4], [2.6, -4.4]].map(([x, z]) => (
        <Luminaria key={`${x}${z}`} posicao={[x, 2.35, z]} tetoY={altura} />
      ))}

      {/* vista da janela */}
      <Predios z={-16} de={-30} ate={20} semente={7} />
      <group rotation={[0, Math.PI / 2, 0]}>
        <Predios z={-22} de={-25} ate={25} semente={9} />
      </group>
      <Arvore posicao={[-9, 0, -2]} semente={4} escala={1.3} />
      <Arvore posicao={[-10, 0, -6]} tipo="alongada" semente={5} escala={1.2} />
    </group>
  );
};

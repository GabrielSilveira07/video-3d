/**
 * PARTE 1, BLOCO 6: Melhorias de BT (troca do TR). Roteiro proposto e aprovado; valores ainda não
 * informados: cartão e selo mostram "— h" / "R$ —" até o usuário passar os números.
 * Rua (Urbano), perto do poste → câmera sobe até o transformador → volta ao Lúcio (cartão + selo).
 * Começa e termina em pose "neutro" + expressão "sorriso", plano inteiro.
 */
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FALAS, quadroDaPalavra } from "../../audio/trilhas";
import { usePlanos, type QuadroCamera, type Vec3 } from "../../camera/camera";
import { PONTOS_URBANO, Urbano } from "../../cenario/presets/Urbano";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro } from "../../movimentos/pack";
import { acentosFala, combinar, parado, reacaoTroca } from "../../movimentos/poses";
import { CartaoCusto, ETAPAS_6, SeloGanho, Titulo, TrilhaEtapas } from "../../numeros/UIParte1";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { palavrasEnfase } from "../../rostos/fala";
import { Cena3D } from "../Cena3D";

export const BLOCO06_DURACAO = 360;

const fala = FALAS.parte1Bloco06;
const FALA = 15;
const Q_TR = quadroDaPalavra(fala, "transformador", FALA, 30);
const Q_PROJETO = quadroDaPalavra(fala, "projeto", FALA, 30);
const Q_AQUI = quadroDaPalavra(fala, "aqui", FALA, 30);
const CARTAO = Q_PROJETO + 6;
const SELO = Q_AQUI + 30;

// Mesma posição de rua do Bloco 3 (perto do poste)
const L: Vec3 = [PONTOS_URBANO.pe_do_poste[0] - 1.1, 0, PONTOS_URBANO.pe_do_poste[2] + 0.4];
const TR = PONTOS_URBANO.transformador as Vec3;

const MARCAS_ROSTO = [
  { de: 0, expressao: "sorriso" },
  { de: FALA, expressao: "duvida" },
  { de: Q_TR - 20, expressao: "feliz" },
  { de: SELO, expressao: "rindo" },
  { de: SELO + 60, expressao: "sorriso" },
];

const MARCAS_POSE = [
  { de: 0, pose: "neutro" as const },
  { de: FALA, pose: "pensativo" as const },
  { de: Q_TR - 30, pose: "apontando_cima" as const, molejo: true },
  { de: Q_PROJETO, pose: "explicando" as const },
  { de: SELO, pose: "comemorando" as const, molejo: true },
  { de: SELO + 55, pose: "neutro" as const },
];

export const Bloco06: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePlanos();

  const rosto = rostoNoQuadro(frame, fps, { marcas: MARCAS_ROSTO, fala: { fala, inicio: FALA, humor: "feliz" } });
  const pose = combinar(
    poseNoQuadro(frame, MARCAS_POSE),
    parado(frame, fps),
    acentosFala(frame, palavrasEnfase(fala).map((p) => FALA + Math.round(p.inicio * fps))),
    reacaoTroca(frame, quadrosDesdeTroca(frame, MARCAS_ROSTO)),
  );

  const camera: QuadroCamera[] = [
    P.inteiro(L, 0),
    P.inteiro(L, FALA + 10, 0.3),
    { quadro: Q_TR - 10, posicao: [TR[0] - 3.2, 2.6, L[2] + 6], alvo: [TR[0], TR[1] - 0.3, TR[2]] },
    { quadro: Q_TR + 15, posicao: [TR[0] - 3.4, 2.8, L[2] + 5.6], alvo: [TR[0], TR[1] - 0.2, TR[2]] },
    P.inteiro(L, Q_PROJETO + 4, 0.4),
    P.inteiro(L, SELO + 40, 0.2),
    P.inteiro(L, BLOCO06_DURACAO),
  ];
  // Foco acompanha o assunto: transformador enquanto a câmera olha para cima
  const olhandoTR = frame >= Q_TR - 18 && frame < Q_PROJETO - 4;
  const foco: Vec3 = olhandoTR ? [TR[0], TR[1] - 0.3, TR[2]] : [L[0], 1.45, L[2]];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      <Cena3D camera={camera} foco={foco} rascunho={rascunho}>
        <Urbano />
        <Lucio pose={pose} rosto={rosto} posicao={L} rotacaoY={0.2} />
      </Cena3D>
      <TrilhaEtapas etapas={ETAPAS_6} atual={6} />
      <Titulo partes={[{ t: "Melhorias de " }, { t: "BT", destaque: true }, { t: ": troca do TR" }]} inicio={FALA + 10} />
      <CartaoCusto
        titulo="Melhorias de BT"
        inicio={CARTAO}
        linhas={[
          { rotulo: "Tempo na atividade", valor: null, unidade: "h", de: CARTAO + 6 },
          { rotulo: "Custo hoje", valor: null, unidade: "R$", de: CARTAO + 14 },
          { rotulo: "Com o Elaborador", valor: null, unidade: "R$", de: CARTAO + 22 },
        ]}
      />
      <SeloGanho base="Troca do TR" valor={null} inicio={SELO} />
      <Sequence from={FALA}>
        <Audio src={staticFile(fala.arquivo)} />
      </Sequence>
    </AbsoluteFill>
  );
};

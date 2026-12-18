/**
 * PARTE 1 · BLOCO 5 · Obras do PO (implantação de RA / BRT / SF6). Roteiro proposto e aprovado; sem números
 * e sem fala por enquanto. Sala (Escritório) → clarão → rua (Urbano), equipamentos no poste com etiquetas →
 * cartão de h.h (pendente) → selo GANHO. Começa e termina em `neutro` (pose e expressão), plano `inteiro`.
 */
import { Audio, Sequence, staticFile, AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { usePlanos, type QuadroCamera, type Vec3 } from "../../camera/camera";
import { Escritorio, PONTOS_ESCRITORIO } from "../../cenario/presets/Escritorio";
import { Urbano } from "../../cenario/presets/Urbano";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro, type MarcaPose } from "../../movimentos/pack";
import { combinar, parado, reacaoTroca } from "../../movimentos/poses";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { FALAS } from "../../audio/trilhas";
import { palavrasEnfase } from "../../rostos/fala";
import { acentosFala } from "../../movimentos/poses";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { Cena3D } from "../Cena3D";
import { EquipamentosPoste, EtiquetaEquip } from "./equipamentos";
import { Balao, CartaoCusto, Clarao, ETAPAS_6, SeloGanho, Titulo, TrilhaEtapas, type LinhaCusto } from "../../numeros/UIParte1";

export const BLOCO05_DURACAO = 360; // 12 s

/** Valores de tela: pendentes (null = "—"). */
const VALORES = { tempoAtividade: null as number | null, horaPO: null as number | null, ganho: null as number | null };

// --- Tempos
const BALAO = 6;
const RUA = 66; // clarão sala → rua
const TITULO = RUA + 14;
const SOBE = RUA + 40; // câmera sobe para o topo do poste
const ETIQUETAS = [130, 150, 170];
const DESCE = 205;
const CARTAO = 212;
const SELO = 272;
const VOLTA = 318; // volta ao neutro; segura até o fim

// --- Posições
const SALA: Vec3 = [PONTOS_ESCRITORIO.centro[0], 0, PONTOS_ESCRITORIO.centro[2]];
const POSTE_X = -3.5;
const RUA_L: Vec3 = [POSTE_X - 1.3, 0, 1.7];

export const Bloco05: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePlanos();

  const marcasPose: MarcaPose[] = [
    { de: 0, pose: "neutro" },
    { de: BALAO + 4, pose: "duvida", transicao: 12, molejo: true },
    { de: RUA - 14, pose: "neutro", transicao: 12 },
    { de: TITULO, pose: "apresentando", transicao: 14 },
    { de: ETIQUETAS[0] - 8, pose: "apontando_cima", transicao: 12, molejo: true },
    { de: DESCE, pose: "explicando", transicao: 14 },
    { de: SELO + 4, pose: "comemorando", transicao: 10, molejo: true },
    { de: VOLTA, pose: "neutro", transicao: 16 },
  ];
  const marcasRosto = [
    { de: 0, expressao: "neutro" },
    { de: BALAO + 6, expressao: "duvida" },
    { de: RUA + 6, expressao: "alegre" },
    { de: ETIQUETAS[0], expressao: "feliz" },
    { de: SELO + 4, expressao: "rindo" },
    { de: VOLTA, expressao: "neutro" },
  ];
  const rosto = rostoNoQuadro(frame, fps, { marcas: marcasRosto, fala: { fala: FALAS.parte1Bloco05, inicio: 6, humor: "feliz" } });
  const acentos = acentosFala(frame, palavrasEnfase(FALAS.parte1Bloco05).map((p) => 6 + Math.round(p.inicio * fps)));
  const pose = combinar(
    acentos,poseNoQuadro(frame, marcasPose), parado(frame, fps), reacaoTroca(frame, quadrosDesdeTroca(frame, marcasRosto)));

  const camSala: QuadroCamera[] = [P.inteiro(SALA, 0), P.inteiro(SALA, RUA - 20), P.medio(SALA, RUA)];
  const topo: QuadroCamera = { quadro: SOBE + 24, posicao: [POSTE_X - 0.3, 3.2, 11], alvo: [POSTE_X, 4.6, 0.9] };
  const camRua: QuadroCamera[] = [
    P.medio(RUA_L, RUA, 0.4),
    P.inteiro(RUA_L, SOBE, 0.4),
    topo,
    { ...topo, quadro: DESCE - 10, posicao: [POSTE_X - 0.1, 3.3, 10.6] },
    P.inteiro(RUA_L, DESCE + 26, 0.3),
    P.inteiro(RUA_L, BLOCO05_DURACAO, 0),
  ];
  const naRua = frame >= RUA;
  const linhas: LinhaCusto[] = [
    { rotulo: "Tempo na atividade", valor: VALORES.tempoAtividade, de: CARTAO + 8, unidade: "h" },
    { rotulo: "Hora da equipe do PO (/h)", valor: VALORES.horaPO, de: CARTAO + 18 },
  ];
  const mostraEtiquetas = frame >= ETIQUETAS[0] && frame < DESCE + 6;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      {naRua ? (
        <Cena3D camera={camRua} foco={[RUA_L[0], 1.45, RUA_L[2]]} rascunho={rascunho}>
          <Urbano />
          <EquipamentosPoste x={POSTE_X} />
          <Lucio pose={pose} rosto={rosto} posicao={RUA_L} rotacaoY={0.35} />
        </Cena3D>
      ) : (
        <Cena3D camera={camSala} foco={[SALA[0], 1.45, SALA[2]]} clima="interno" rascunho={rascunho}>
          <Escritorio />
          <Lucio pose={pose} rosto={rosto} posicao={SALA} />
        </Cena3D>
      )}

      <TrilhaEtapas etapas={ETAPAS_6} atual={frame >= RUA ? 5 : 4} />
      <Balao texto="E quando precisa de obra?" inicio={BALAO} fim={RUA - 16} />
      <Titulo partes={[{ t: "Obras do PO:", destaque: true }, { t: " RA, BRT e SF6" }]} inicio={TITULO} />
      {mostraEtiquetas && (
        <>
          <EtiquetaEquip sigla="SF6" nome="Chave a gás SF6" inicio={ETIQUETAS[2]} x={74} y={22} />
          <EtiquetaEquip sigla="RA" nome="Religador automático" inicio={ETIQUETAS[0]} x={74} y={34} />
          <EtiquetaEquip sigla="BRT" nome="Banco de reguladores" inicio={ETIQUETAS[1]} x={74} y={54} />
        </>
      )}
      <CartaoCusto titulo="Obras do PO" linhas={linhas} inicio={CARTAO} />
      <SeloGanho base="h.h da equipe do PO" valor={VALORES.ganho} unidade="h" inicio={SELO} />
      <Clarao centro={RUA} />
      <Sequence from={6}>
        <Audio src={staticFile(FALAS.parte1Bloco05.arquivo)} />
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * PARTE 1 · BLOCO 1: Análise técnica (0–9 s). Lúcio na primeira sala apresenta o setor;
 * cartão de custo e selo GANHO. Valores ainda não definidos: exibidos como "—".
 * Áudio desligado até os valores serem fechados (take gravado mantido em FALAS.parte1Bloco01;
 * os tempos da fala já sincronizam rosto, poses e UI).
 */
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FALAS, quadroDaPalavra } from "../../audio/trilhas";
import { usePlanos } from "../../camera/camera";
import { Escritorio, PONTOS_ESCRITORIO } from "../../cenario/presets/Escritorio";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro, type MarcaPose } from "../../movimentos/pack";
import { acentosFala, combinar, parado, reacaoTroca } from "../../movimentos/poses";
import { CartaoCusto, SeloGanho, Titulo, TrilhaEtapas } from "../../numeros/UIParte1";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { palavrasEnfase } from "../../rostos/fala";
import { Cena3D } from "../Cena3D";

export const BLOCO01_DURACAO = 270; // 9 s
const FPS = 30;
const COM_AUDIO = false; // ligar quando os valores forem definidos e o áudio aprovado

// Valores pendentes (null = "—"): preencher quando o usuário informar
const TEMPO_ATIVIDADE_H: number | null = null;
const VALOR_HORA_ANALISTA: number | null = null;
const GANHO: number | null = null;

const FALA = FALAS.parte1Bloco01;
const INICIO_FALA = 15;
const Q = (p: string) => quadroDaPalavra(FALA, p, INICIO_FALA, FPS);
const AQUI = Q("aqui,");
const ANALISE = Q("Análise");
const INFORMACOES = Q("informações,");
const ELABORADOR = Q("Elaborador");
const SOZINHO = Q("sozinho!");
const FIM_FALA = INICIO_FALA + Math.round(FALA.palavras[FALA.palavras.length - 1].fim * FPS);

const LUCIO = PONTOS_ESCRITORIO.centro;

/** `rascunho`: sem pós-processamento, só para conferência (render com --props='{"rascunho":true}'). */
export const Bloco01: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();

  const marcasRosto = [
    { de: 0, expressao: "sorriso" },
    { de: ELABORADOR, expressao: "alegre" },
    { de: SOZINHO, expressao: "rindo" },
    { de: FIM_FALA + 25, expressao: "sorriso" },
  ];
  const rosto = rostoNoQuadro(frame, fps, { marcas: marcasRosto, fala: { fala: FALA, inicio: INICIO_FALA, humor: "feliz" } });

  const marcasPose: MarcaPose[] = [
    { de: 0, pose: "neutro" },
    { de: AQUI - 8, pose: "apresentando", transicao: 14 },
    { de: INFORMACOES - 10, pose: "explicando", transicao: 14 },
    { de: SOZINHO - 6, pose: "comemorando", transicao: 10, molejo: true },
    { de: BLOCO01_DURACAO - 40, pose: "neutro", transicao: 16 },
  ];
  const enfases = palavrasEnfase(FALA).map((p) => INICIO_FALA + Math.round(p.inicio * fps));
  const pose = combinar(
    poseNoQuadro(frame, marcasPose),
    parado(frame, fps),
    acentosFala(frame, enfases),
    reacaoTroca(frame, quadrosDesdeTroca(frame, marcasRosto)),
  );

  const camera = [
    PLANOS.inteiro(LUCIO, 0, 0.4),
    PLANOS.inteiro(LUCIO, ANALISE, 0.2),
    PLANOS.inteiro(LUCIO, ELABORADOR, -0.2),
    PLANOS.inteiro(LUCIO, SOZINHO + 20, -0.2),
    PLANOS.inteiro(LUCIO, BLOCO01_DURACAO - 10, 0.4),
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.paredeInterna }}>
      <Cena3D camera={camera} foco={[0, 1.25, 0]} clima="interno" rascunho={rascunho}>
        <Escritorio />
        <Lucio pose={pose} rosto={rosto} posicao={LUCIO} />
      </Cena3D>
      <TrilhaEtapas atual={1} />
      <Titulo inicio={ANALISE - 6} partes={[{ t: "Tudo começa na " }, { t: "Análise técnica", destaque: true }]} />
      <CartaoCusto
        titulo="Análise técnica"
        inicio={INFORMACOES - 6}
        linhas={[
          { rotulo: "Tempo na atividade", valor: TEMPO_ATIVIDADE_H, unidade: "h", de: INFORMACOES + 2 },
          { rotulo: "Valor/Hora Analista", valor: VALOR_HORA_ANALISTA, unidade: "R$", de: INFORMACOES + 10 },
        ]}
      />
      <SeloGanho base="hora do Analista" valor={GANHO} detalhe="por protocolo" inicio={SOZINHO} />
      {COM_AUDIO && (
        <Sequence from={INICIO_FALA}>
          <Audio src={staticFile(FALA.arquivo)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

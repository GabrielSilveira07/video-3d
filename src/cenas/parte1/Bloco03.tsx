/**
 * PARTE 1, BLOCO 3: Viabilidade em campo (20,5–37 s do roteiro, 16,5 s).
 * Sala (Escritorio) → Lúcio anda até a janela → câmera atravessa o vidro (clarão) → rua (Urbano),
 * pé do poste, cartão de custo + selo GANHO → câmera volta pela janela → sala, plano inteiro.
 * Começa e termina em pose "neutro" + expressão "neutro" (continuidade entre blocos).
 */
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FALAS, type Fala } from "../../audio/trilhas";
import { usePlanos, type QuadroCamera, type Vec3 } from "../../camera/camera";
import { Escritorio, PONTOS_ESCRITORIO } from "../../cenario/presets/Escritorio";
import { PONTOS_URBANO, Urbano } from "../../cenario/presets/Urbano";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro } from "../../movimentos/pack";
import { acentosFala, andar, combinar, parado, reacaoTroca, velocidadeAndar, virar } from "../../movimentos/poses";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { palavrasEnfase } from "../../rostos/fala";
import { Cena3D } from "../Cena3D";
import { Balao, CartaoCusto, Clarao, Pin, SeloGanho, Titulo, TrilhaEtapas } from "../../numeros/UIParte1";

export const BLOCO03_DURACAO = 495;

// --- Tempos (quadros, 30 fps)
const RUA = 150; // clarão de ida pela janela
const VOLTA = 390; // clarão de volta
const FALA_A = 6; // "Ainda faltou? Bora pra campo!"
const CORTE_FALA = 2.3; // s: divide o take em duas frases
const FALA_B = 175; // "O projetista vai até o local e levanta as coordenadas."
const ANDA = 42;
const PPS = 2.6;

// --- Posições
const INICIO: Vec3 = [-2, 0, -0.4];
const JANELA: Vec3 = [PONTOS_ESCRITORIO.janela[0] + 0.3, 0, PONTOS_ESCRITORIO.janela[2] + 0.1];
const RUA_L: Vec3 = [PONTOS_URBANO.pe_do_poste[0] - 1.1, 0, PONTOS_URBANO.pe_do_poste[2] + 0.4];
const dx = JANELA[0] - INICIO[0];
const dz = JANELA[2] - INICIO[2];
const RUMO = Math.atan2(dx, dz);
const ANDA_DUR = Math.round((Math.hypot(dx, dz) / velocidadeAndar(PPS)) * 30);

// --- Fala: um take, dividido em duas frases (a segunda acontece na rua)
const take = FALAS.parte1Bloco03;
const falaA: Fala = { ...take, palavras: take.palavras.filter((p) => p.inicio < CORTE_FALA) };
const falaB: Fala = { ...take, palavras: take.palavras.filter((p) => p.inicio >= CORTE_FALA) };
const INICIO_B = FALA_B - Math.round(CORTE_FALA * 30); // offset dos timestamps da frase B
const naFala = (f: Fala, ini: number, palavra: string) => ini + Math.round((f.palavras.find((p) => p.texto.toLowerCase().startsWith(palavra))?.inicio ?? 0) * 30);
const Q_LOCAL = naFala(falaB, INICIO_B, "local");
const Q_COORD = naFala(falaB, INICIO_B, "coordenadas");
const CARTAO = Q_LOCAL - 10;
const SELO = Q_COORD + 50;

const MARCAS_ROSTO = [
  { de: 0, expressao: "neutro" },
  { de: FALA_A + 2, expressao: "surpreso" },
  { de: FALA_A + 34, expressao: "feliz" },
  { de: RUA + 8, expressao: "alegre" },
  { de: SELO, expressao: "rindo" },
  { de: VOLTA + 30, expressao: "neutro" },
];

const MARCAS_POSE = [
  { de: 0, pose: "neutro" as const },
  { de: FALA_A, pose: "duvida" as const, molejo: true },
  { de: FALA_A + 30, pose: "neutro" as const },
  { de: RUA, pose: "apresentando" as const },
  { de: Q_LOCAL - 6, pose: "apontando" as const, molejo: true },
  { de: Q_COORD + 6, pose: "explicando" as const },
  { de: SELO, pose: "comemorando" as const, molejo: true },
  { de: SELO + 50, pose: "neutro" as const },
  { de: VOLTA + 10, pose: "neutro" as const },
];

export const Bloco03: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePlanos();

  const naRua = frame >= RUA && frame < VOLTA;
  const fala = frame < RUA ? { fala: falaA, inicio: FALA_A } : { fala: falaB, inicio: INICIO_B };
  const rosto = rostoNoQuadro(frame, fps, { marcas: MARCAS_ROSTO, fala: { ...fala, humor: "feliz" } });
  const enfases = [...palavrasEnfase(falaA).map((p) => FALA_A + Math.round(p.inicio * fps)), ...palavrasEnfase(falaB).map((p) => INICIO_B + Math.round(p.inicio * fps))];

  const pose = combinar(
    poseNoQuadro(frame, MARCAS_POSE),
    parado(frame, fps),
    frame < RUA ? andar(frame, { inicio: ANDA, duracao: ANDA_DUR, passosPorSegundo: PPS, fps }) : {},
    acentosFala(frame, enfases),
    reacaoTroca(frame, quadrosDesdeTroca(frame, MARCAS_ROSTO)),
  );

  // Sala: anda até a janela e fica de costas (olhando a rua). Na volta já está de frente para a câmera.
  const t = interpolate(frame, [ANDA, ANDA + ANDA_DUR], [0, 1], { easing: Easing.inOut(Easing.sin), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const posSala: Vec3 = frame < RUA ? [INICIO[0] + dx * t, 0, INICIO[2] + dz * t] : JANELA;
  const giro = frame < RUA ? (virar(frame, { inicio: ANDA - 8, duracao: 14, de: 0, para: RUMO }).raiz?.rot?.[1] ?? 0) : 0;

  const cabeca = (p: Vec3): Vec3 => [p[0], 1.45, p[2]];

  const camSala: QuadroCamera[] =
    frame < RUA
      ? [
          P.inteiro(INICIO, 0),
          P.inteiro(INICIO, ANDA, -0.2),
          { quadro: ANDA + ANDA_DUR, posicao: [0.2, 1.9, 2.4], alvo: [-5.5, 1.4, -2.4] },
          { quadro: RUA, posicao: [-5.6, 1.8, -1.2], alvo: [-8, 1.8, -1.6] },
        ]
      : [
          { quadro: VOLTA, posicao: [-5.7, 1.7, -0.6], alvo: [-3, 1.4, -1.6] },
          P.inteiro(JANELA, VOLTA + 50, 0.3),
          P.inteiro(JANELA, BLOCO03_DURACAO),
        ];
  const camRua: QuadroCamera[] = [
    P.close(RUA_L, RUA, -0.4),
    P.geral(RUA_L, RUA + 45, 1.4),
    P.geral(RUA_L, SELO - 10, 1.8),
    P.inteiro(RUA_L, SELO + 40, 0.6),
    P.inteiro(RUA_L, VOLTA - 20, 0),
    P.close(RUA_L, VOLTA, 0),
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      {naRua ? (
        <Cena3D camera={camRua} foco={cabeca(RUA_L)} rascunho={rascunho}>
          <Urbano />
          <Lucio pose={pose} rosto={rosto} posicao={RUA_L} rotacaoY={0.2} />
        </Cena3D>
      ) : (
        <Cena3D camera={camSala} foco={cabeca(posSala)} clima="interno" rascunho={rascunho}>
          <Escritorio />
          <Lucio pose={pose} rosto={rosto} posicao={posSala} rotacaoY={giro} />
        </Cena3D>
      )}

      <TrilhaEtapas atual={3} />
      <Balao texto="Ainda faltou?" inicio={4} fim={60} />
      <Titulo inicio={FALA_A + 40} fim={BLOCO03_DURACAO - 12} partes={[{ t: "Viabilidade em " }, { t: "campo", destaque: true }, { t: ": levantamento" }]} />
      <Pin x={72} y={58} inicio={Q_COORD} fim={VOLTA - 25} />
      <CartaoCusto
        titulo="Viabilidade em campo"
        inicio={CARTAO}
        fim={VOLTA - 12}
        linhas={[
          { rotulo: "Viabilidade de Campo", valor: 189.81, de: CARTAO + 6 },
          { rotulo: "BackOffice + Análise técnica", valor: 45.23, de: CARTAO + 18 },
          { rotulo: "Por protocolo", valor: 235.04, de: CARTAO + 34, total: true },
        ]}
        rodape="hoje: R$ 338,50"
      />
      <SeloGanho base="Viabilidade de Campo + Elaborador" valor={103.46} detalhe="por protocolo × 5.062" inicio={SELO} fim={BLOCO03_DURACAO - 20} />
      <Clarao centro={RUA} />
      <Clarao centro={VOLTA} />

      <Sequence from={FALA_A} durationInFrames={Math.round(CORTE_FALA * 30)}>
        <Audio src={staticFile(take.arquivo)} />
      </Sequence>
      <Sequence from={FALA_B}>
        <Audio src={staticFile(take.arquivo)} trimBefore={Math.round(CORTE_FALA * 30)} />
      </Sequence>
    </AbsoluteFill>
  );
};

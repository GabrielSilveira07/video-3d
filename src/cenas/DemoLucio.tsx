/**
 * Cena de validação da stack: bairro + Lúcio falando (ElevenLabs + lip flap), acenando e pulando,
 * contador numérico, câmera com dolly e profundidade de campo. Valores numéricos são ilustrativos.
 */
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { usePlanos } from "../camera/camera";
import { Urbano } from "../cenario/presets/Urbano";
import { FALAS, quadroDaPalavra } from "../audio/trilhas";
import { acentosFala, aceno, combinar, concorda, parado, pulo, reacaoTroca } from "../movimentos/poses";
import { Contador } from "../numeros/Contador";
import { PALETA } from "../estilo/tema";
import { Lucio } from "../personagens/Lucio";
import { rostoNoQuadro } from "../rostos/animacao";
import { quadrosDesdeTroca } from "../rostos/expressoes";
import { palavrasEnfase } from "../rostos/fala";
import { Cena3D } from "./Cena3D";

export const DEMO_DURACAO = 210;

const LUCIO: [number, number, number] = [0, 0, 0];
const INICIO_FALA = 12;
// Contador entra exatamente quando o Lúcio diz "números" (timestamp do ElevenLabs)
const NUMERO = quadroDaPalavra(FALAS.lucioOla, "números", INICIO_FALA, 30);

export const DemoLucio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const retrato = height > width;
  const PLANOS = usePlanos();
  const marcas = [
    { de: 0, expressao: "neutro" },
    { de: 8, expressao: "sorriso" },
    { de: NUMERO + 2, expressao: "rindo" },
    { de: NUMERO + 40, expressao: "alegre" },
  ];
  const rosto = rostoNoQuadro(frame, fps, { marcas, fala: { fala: FALAS.lucioOla, inicio: INICIO_FALA, humor: "feliz" } });
  const enfases = palavrasEnfase(FALAS.lucioOla).map((p) => INICIO_FALA + Math.round(p.inicio * fps));

  const pose = combinar(
    parado(frame, fps),
    aceno(frame, { inicio: 18, duracao: 50, lado: "dir", fps }),
    concorda(frame, { inicio: 92, vezes: 2 }),
    pulo(frame, { inicio: NUMERO, altura: 0.32 }),
    acentosFala(frame, enfases),
    reacaoTroca(frame, quadrosDesdeTroca(frame, marcas)),
  );

  const camera = [
    PLANOS.geral(LUCIO, 0, 1.2),
    PLANOS.inteiro(LUCIO, 70, 0.6),
    PLANOS.medio(LUCIO, 112, 0.2),
    PLANOS.inteiro(LUCIO, 150, -0.6),
    PLANOS.inteiro(LUCIO, DEMO_DURACAO, -1.6),
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      <Cena3D camera={camera} foco={[0, 1.25, 0]}>
        <Urbano />
        <Lucio pose={pose} rosto={rosto} posicao={LUCIO} />
      </Cena3D>
      {/* Reels: números no terço superior livre; horizontal: sobre o céu */}
      <Contador valor={1_200_000} moeda inicio={NUMERO} x={50} y={retrato ? 10 : 16} tamanho={72} cor={PALETA.verde} corTexto={PALETA.branco} />
      <Contador valor={260_000} inicio={NUMERO + 14} x={retrato ? 28 : 24} y={retrato ? 17 : 30} tamanho={54} />
      <Contador valor={480_000} inicio={NUMERO + 24} x={retrato ? 72 : 76} y={retrato ? 17 : 30} tamanho={54} />
      <Sequence from={INICIO_FALA}>
        <Audio src={staticFile(FALAS.lucioOla.arquivo)} />
      </Sequence>
    </AbsoluteFill>
  );
};
